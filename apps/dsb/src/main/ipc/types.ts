import type { IPCContract as InfraIpc } from "#main/infra/types";
import type { IPCContract as CmdIPC } from "#main/ioc/cmd/types";
import type { IPCContract as ImageIpc } from "#main/ioc/image/types";
import type { IPC as KVIPC } from "#main/ioc/kv/types";
import type { IPCContract as XmlIpc } from "#main/ioc/xml/types";
import type { IpcMainInvokeEvent } from "electron";

export interface IPC extends KVIPC, CmdIPC, XmlIpc, InfraIpc, ImageIpc {
  test: {
    args: [];
    return: void;
  };
}

export type IPCHandler<TKey extends keyof IPC> = IPC[TKey] extends {
  args: infer TArgs;
  return: infer TReturn;
}
  ? (
      ...args: TArgs extends unknown[]
        ? [IpcMainInvokeEvent, ...TArgs]
        : [IpcMainInvokeEvent]
    ) => TReturn | Promise<TReturn>
  : never;
