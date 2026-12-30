import type { AutoInputToVCParams } from "#main/features/cmd/types";
import { ipc } from "#renderer/lib/ipc";
import {
  queryOptions,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

// 自动录入功能
export const useAutoInputToVC = () => {
  return useMutation({
    mutationFn: (params: AutoInputToVCParams) => {
      return ipc.invoke("WIN/autoInputToVC", params);
    },
  });
};

// Electron 相关函数
export const fetchOpenAtLogin = () =>
  queryOptions({
    queryKey: ["APP/OPEN_AT_LOGIN"],
    queryFn: async () => {
      return await ipc.invoke("APP/OPEN_AT_LOGIN");
    },
  });

export const useOpenAtLogin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (openAtLogin: boolean) => {
      return await ipc.invoke("APP/OPEN_AT_LOGIN", openAtLogin);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: fetchOpenAtLogin().queryKey,
      });
    },
  });
};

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

export const useMobileMode = () => {
  return useMutation({
    mutationFn: async (mobile: boolean) => {
      return await ipc.invoke("APP/MOBILE_MODE", mobile);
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

export const useShowOpenDialog = () => {
  return useMutation({
    mutationFn: async (options: Electron.OpenDialogOptions) => {
      const filePaths = await ipc.invoke("APP/SHOW_OPEN_DIALOG", options);
      return filePaths;
    },
  });
};

export const fetchIsRunAsAdmin = () => {
  return queryOptions({
    queryKey: ["WIN/isRunAsAdmin"],
    queryFn: async () => {
      const data = await ipc.invoke("WIN/isRunAsAdmin");
      return data;
    },
  });
};
