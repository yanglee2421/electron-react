import { ipc } from "#renderer/lib/ipc";
import { queryOptions, useMutation } from "@tanstack/react-query";

export const useOpenPath = () => {
  return useMutation({
    mutationFn: async (path: string) => {
      return await ipc.invoke("APP/OPEN_PATH", path);
    },
  });
};

export const useOpenDevTools = () => {
  return useMutation({
    mutationFn: async () => {
      await ipc.invoke("APP/OPEN_DEV_TOOLS");
      return true;
    },
  });
};

export const useSelectFile = () => {
  return useMutation({
    mutationFn: async (filters: Electron.FileFilter[]) => {
      return ipc.invoke("APP/SELECT_FILE", filters);
    },
  });
};

export const useMD5BackupImage = () => {
  return useMutation({
    mutationFn: async (path: string) => {
      await ipc.invoke("MD5/MD5_BACKUP_IMAGE", path);
      return true;
    },
  });
};

export const useMD5Compute = () => {
  return useMutation({
    mutationFn: async (path: string) => {
      const result = await ipc.invoke("MD5/MD5_COMPUTE", path);
      return result;
    },
  });
};

export const useShowOpenDialog = () => {
  return useMutation({
    mutationFn: async (options: Electron.OpenDialogOptions) => {
      const filePaths = await ipc.invoke("APP/SHOW_OPEN_DIALOG", options);
      return filePaths;
    },
  });
};

export const useSelectXMLPDFFromFolder = () => {
  return useMutation({
    mutationFn: async (paths: string[]) => {
      const filePaths = await ipc.invoke(
        "XML/SELECT_XML_PDF_FROM_FOLDER",
        paths,
      );

      return filePaths;
    },
  });
};

export const fetchXMLPDFCompute = (filePaths: string[]) => {
  return queryOptions({
    queryKey: ["XML/XML_PDF_COMPUTE", filePaths],
    queryFn: async () => {
      const result = await ipc.invoke("XML/XML_PDF_COMPUTE", filePaths);
      return result;
    },
  });
};
