/**
 * hooks/resources/prod/Vat.r.ts
 * VAT calculation: upload sales and purchase invoices for a period, check
 * them, and get the VAT figures and Excel reports. Needs the "VAT Calculation
 * Software" service (see Services.r.ts); without it the list still shows past
 * calculations and `meta.access` is false.
 *
 *   useVatCalculations()           infinite list + meta (access, canManage, canOrder, limits…)
 *   useVatCalculation(id)          one calculation: totals, files, the file waiting to be confirmed
 *   useCreateVatCalculation()      mutate({ body })
 *   useDeleteVatCalculation()      mutate({ params: { path: { calculation } } })
 *   useFinalizeVatCalculation() / useReopenVatCalculation()
 *   useUploadVatFile()             mutate({ id, kind, file })   multipart
 *   useConfirmVatImport() / useDiscardVatImport()
 *   useVatLines(id, filters)       infinite list of imported lines
 *   useUpdateVatLine()             corrects a line's values (keys come from options.columns)
 *   useExcludeVatLine() / useReviewVatLine() / useReviewAllVatLines() / useClassifyVatLines()
 *   useVatClassifications()        customers and suppliers with a fixed treatment
 *   useVatOptions()                treatments, report names, box labels, declaration (rarely changes)
 *   useDownloadVatFile()           mutate(kind) templates, workbook, one report sheet, validation report
 */
import { client, filePart, type PickedFile } from "@/api/client";
import { nextLaravelPage } from "@/api/pagination";
import { $api } from "@/api/query";
import { providerJobKey } from "@/hooks/resources/prod/Provider.r";
import type { JsonBody, ResData, ResItem } from "@/api/types";
import { CSV, XLSX, saveAndShare } from "@/lib/saveFile";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext } from "react";

export type VatCalculation = ResData<"/vat/calculations/{calculation}">;
/** The file that has been checked and waits to be confirmed, with its first lines and their problems. */
export type VatPending = NonNullable<VatCalculation["pending"]>;
export type VatCalculationView = VatCalculation;
export type VatListItem = ResItem<"/vat/calculations">;
export type VatLine = ResItem<"/vat/calculations/{calculation}/lines">;
export type VatClassification = ResItem<"/vat/classifications">;
export type VatOptions = ResData<"/vat/options">;
export type VatCalculationBody = JsonBody<"/vat/calculations", "post">;
export type VatClassificationBody = JsonBody<"/vat/classifications", "post">;

export type VatLineFilters = { kind?: string; status?: string; search?: string };

/**
 * Set to a provider job id to point every hook below at that job's calculation
 * (/provider/jobs/{job}/calculation…). The job id is written into the path;
 * the `calculation` param the components pass is then ignored.
 */
export const VatJobContext = createContext<string | null>(null);

const jobPath = <P extends string>(job: string | null, path: P): P =>
  job
    ? (path.replace(/^\/vat\/calculations\/\{calculation\}|^\/vat(?=\/)/, `/provider/jobs/${job}/calculation`) as P)
    : path;
const useJobPath = <P extends string>(path: P) => jobPath(useContext(VatJobContext), path);

const listKey = () => $api.queryOptions("get", "/vat/calculations").queryKey;
const linesKey = (id: string, job: string | null = null) =>
  $api.queryOptions("get", jobPath(job, "/vat/calculations/{calculation}/lines"), {
    params: { path: { calculation: id } },
  }).queryKey;
const classificationsKey = () =>
  $api.queryOptions("get", "/vat/classifications").queryKey;

export const vatCalculationOptions = (id: string, job: string | null = null) =>
  $api.queryOptions(
    "get",
    jobPath(job, "/vat/calculations/{calculation}"),
    { params: { path: { calculation: id } } },
    {
      select: (res) => res.data,
      meta: { reportErrors: true },
    },
  );

export function useVatCalculations() {
  return $api.useInfiniteQuery(
    "get",
    "/vat/calculations",
    { params: { query: { per_page: 20 } } },
    {
      pageParamName: "page",
      initialPageParam: 1,
      getNextPageParam: nextLaravelPage,
      select: (data) => {
        const meta = data.pages[0]?.meta;
        return {
          items: data.pages.flatMap((p) => p.data),
          total: meta?.total ?? 0,
          access: meta?.access ?? false,
          canManage: meta?.can_manage ?? false,
          canOrder: meta?.can_order ?? false,
          limits: meta?.limits,
          registration: meta?.registration,
          softwareServices: meta?.software_services ?? [],
          legalEntities: meta?.legal_entities ?? [],
          disclaimer: meta?.disclaimer ?? "",
        };
      },
      meta: { reportErrors: true },
    },
  );
}

export function useVatCalculation(id: string | undefined) {
  const job = useContext(VatJobContext);
  return useQuery({ ...vatCalculationOptions(id ?? "", job), enabled: !!id });
}

export const useVatOptions = () =>
  $api.useQuery("get", useJobPath("/vat/options"), undefined, {
    select: (res) => res.data,
    staleTime: 60 * 60 * 1000,
    meta: { reportErrors: true },
  });

/** Refreshes the list and, when given, one calculation and its lines. */
function useRefreshAfterWrite() {
  const queryClient = useQueryClient();
  const job = useContext(VatJobContext);
  return (id?: string) =>
    Promise.all([
      job ? queryClient.invalidateQueries({ queryKey: providerJobKey(job) }) : undefined,
      queryClient.invalidateQueries({ queryKey: listKey() }),
      id
        ? queryClient.invalidateQueries({
            queryKey: vatCalculationOptions(id, job).queryKey,
          })
        : undefined,
      id
        ? queryClient.invalidateQueries({ queryKey: linesKey(id, job) })
        : undefined,
    ]);
}

export function useCreateVatCalculation() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("post", "/vat/calculations", {
    onSuccess: () => refresh(),
    meta: { skipGlobalError: true },
  });
}

/** The calculation no longer exists, so it is removed from the cache, not refetched (a 404). */
export function useDeleteVatCalculation() {
  const queryClient = useQueryClient();
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("delete", useJobPath("/vat/calculations/{calculation}"), {
    onSuccess: (_res, vars) => {
      const id = vars.params.path.calculation;
      queryClient.removeQueries({ queryKey: vatCalculationOptions(id).queryKey });
      queryClient.removeQueries({ queryKey: linesKey(id) });
      return refresh();
    },
  });
}

export function useFinalizeVatCalculation() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("post", useJobPath("/vat/calculations/{calculation}/finalize"), {
    onSuccess: (_res, vars) => refresh(vars.params.path.calculation),
  });
}

export function useReopenVatCalculation() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("post", useJobPath("/vat/calculations/{calculation}/reopen"), {
    onSuccess: (_res, vars) => refresh(vars.params.path.calculation),
  });
}

export type { PickedFile };

/** Sends the picked .xlsx / .csv; the backend checks it and keeps it pending until confirmed. */
export function useUploadVatFile() {
  const refresh = useRefreshAfterWrite();
  const path = useJobPath("/vat/calculations/{calculation}/upload");
  return useMutation({
    mutationFn: async ({
      id,
      kind,
      file,
    }: {
      id: string;
      kind: "sales" | "purchases";
      file: PickedFile;
    }) => {
      const form = new FormData();
      form.append("kind", kind);
      form.append("file", filePart(file));
      const { data } = await client.POST(
        path,
        {
          params: { path: { calculation: id } },
          body: form as never,
          bodySerializer: (body) => body as never,
        },
      );
      return data;
    },
    onSuccess: (_res, vars) => refresh(vars.id),
  });
}

export function useConfirmVatImport() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation(
    "post",
    useJobPath("/vat/calculations/{calculation}/imports/{batch}/confirm"),
    {
      onSuccess: (_res, vars) => refresh(vars.params.path.calculation),
    },
  );
}

export function useDiscardVatImport() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation(
    "delete",
    useJobPath("/vat/calculations/{calculation}/imports/{batch}"),
    {
      onSuccess: (_res, vars) => refresh(vars.params.path.calculation),
    },
  );
}

export function useVatLines(id: string, filters: VatLineFilters = {}) {
  const query = Object.fromEntries(
    Object.entries({ ...filters, per_page: 25 }).filter(
      ([, v]) => v !== undefined && v !== "",
    ),
  );
  return $api.useInfiniteQuery(
    "get",
    useJobPath("/vat/calculations/{calculation}/lines"),
    { params: { path: { calculation: id }, query } },
    {
      pageParamName: "page",
      initialPageParam: 1,
      getNextPageParam: nextLaravelPage,
      select: (data) => ({
        items: data.pages.flatMap((p) => p.data),
        total: data.pages[0]?.meta.total ?? 0,
      }),
      meta: { reportErrors: true },
    },
  );
}

/**
 * Corrects one line. `input` is keyed by the template column keys of GET
 * /vat/options (`party_name`, `party_trn`, `taxable_amount`…). The spec types
 * `input` as an array although it is an object, so the caller casts the body;
 * the line is calculated again by the backend.
 */
export function useUpdateVatLine() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("put", useJobPath("/vat/calculations/{calculation}/lines/{line}"), {
    onSuccess: (_res, vars) => refresh(vars.params.path.calculation),
    meta: { skipGlobalError: true },
  });
}

export function useExcludeVatLine() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation(
    "post",
    useJobPath("/vat/calculations/{calculation}/lines/{line}/exclude"),
    { onSuccess: (_res, vars) => refresh(vars.params.path.calculation) },
  );
}

export function useReviewVatLine() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation(
    "post",
    useJobPath("/vat/calculations/{calculation}/lines/{line}/review"),
    { onSuccess: (_res, vars) => refresh(vars.params.path.calculation) },
  );
}

export function useReviewAllVatLines() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("post", useJobPath("/vat/calculations/{calculation}/review-all"), {
    onSuccess: (_res, vars) => refresh(vars.params.path.calculation),
  });
}

/** Gives every line of one side with no VAT treatment the chosen one. */
export function useClassifyVatLines() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("post", useJobPath("/vat/calculations/{calculation}/classify"), {
    onSuccess: (_res, vars) => refresh(vars.params.path.calculation),
    meta: { skipGlobalError: true },
  });
}

export const useVatClassifications = () =>
  $api.useQuery("get", "/vat/classifications", undefined, {
    select: (res) => ({ items: res.data, canManage: res.meta.can_manage }),
    meta: { reportErrors: true },
  });

function useRefreshClassifications() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: classificationsKey() });
}

export function useCreateVatClassification() {
  const refresh = useRefreshClassifications();
  return $api.useMutation("post", "/vat/classifications", {
    onSuccess: () => refresh(),
    meta: { skipGlobalError: true },
  });
}

export function useUpdateVatClassification() {
  const refresh = useRefreshClassifications();
  return $api.useMutation("put", "/vat/classifications/{classification}", {
    onSuccess: () => refresh(),
    meta: { skipGlobalError: true },
  });
}

export function useDeleteVatClassification() {
  const refresh = useRefreshClassifications();
  return $api.useMutation("delete", "/vat/classifications/{classification}", {
    onSuccess: () => refresh(),
  });
}

export type VatDownload =
  | { what: "template"; kind: "sales" | "purchases"; format: "xlsx" | "csv" }
  | { what: "workbook"; id: string; name: string }
  | { what: "report"; id: string; report: string; name: string }
  | { what: "validation"; id: string; batch: string; name: string };

/** Downloads a template, the workbook, one report sheet or a validation report and opens the share sheet. */
export function useDownloadVatFile() {
  const job = useContext(VatJobContext);
  return useMutation({
    mutationFn: async (d: VatDownload) => {
      const opts = { parseAs: "arrayBuffer" } as const;
      if (d.what === "template") {
        const { data } = await client.GET(jobPath(job, "/vat/templates/{kind}/{format}"), {
          params: { path: { kind: d.kind, format: d.format } },
          ...opts,
        });
        await saveAndShare(
          data as ArrayBuffer,
          `${d.kind} template.${d.format}`,
          d.format === "csv" ? CSV : XLSX,
        );
      } else if (d.what === "workbook") {
        const { data } = await client.GET(jobPath(job, "/vat/calculations/{calculation}/report"), {
          params: { path: { calculation: d.id } },
          ...opts,
        });
        await saveAndShare(data as ArrayBuffer, `${d.name} VAT workbook.xlsx`, XLSX);
      } else if (d.what === "report") {
        const { data } = await client.GET(jobPath(job, "/vat/calculations/{calculation}/reports/{report}"),
          { params: { path: { calculation: d.id, report: d.report } }, ...opts },
        );
        await saveAndShare(data as ArrayBuffer, `${d.name} ${d.report}.xlsx`, XLSX);
      } else {
        const { data } = await client.GET(jobPath(job, "/vat/calculations/{calculation}/imports/{batch}/validation-report"),
          {
            params: { path: { calculation: d.id, batch: d.batch } },
            ...opts,
          },
        );
        await saveAndShare(data as ArrayBuffer, `${d.name} validation report.xlsx`, XLSX);
      }
    },
  });
}
