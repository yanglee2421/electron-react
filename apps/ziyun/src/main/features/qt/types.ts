import type { schema } from "@yanglee2421/external-db";
import type { QT } from "./qt";

export interface SetupAppInput {
  qtAppPath: string;
  qtDataDirectory: string;
}

export interface SetYiqiConfigLibInput {
  id: number;
  lib: string;
}

export interface Fetch502DateInput {
  ids: string[];
  user: string;
  zx: string;
  date: string;
}

export interface QTCHR53AInput {
  user: string;
  date: string;
  ids: number[];
}

export interface FetchDetectionsInput {
  date: string;
  user: string;
  zx: string;
  zh: string;
  result: string;
  pageIndex: number;
  pageSize: number;
}

export interface FetchQTVerifiesInput {
  date: string;
  user: string;
  zx: string;
  pageIndex: number;
  pageSize: number;
}

export interface FetchQuartorsInput {
  date: string;
  user: string;
  zx: string;
  pageIndex: number;
  pageSize: number;
}

export interface AnniversaryInput {
  pageIndex: number;
  pageSize: number;
}

interface QTConfigItem {
  key: string;
  value: string;
}

export interface SetQTConfigInput {
  values: QTConfigItem[];
}

export interface UpsertUserInput {
  recId?: number;
  name: string;
  pwd: string;
  power: string;
}

export interface QTMigrateDBInput {
  source: string;
  target: string;
}

export type Quartor = typeof schema.quartors.$inferSelect;

export interface IPC {
  "qt/migrate-db": {
    args: [QTMigrateDBInput];
    return: ReturnType<QT["migrateDB"]>;
  };
  "qt/export-db": {
    args: [];
    return: ReturnType<QT["exportDB"]>;
  };
  "qt/reconnect-db": {
    args: [];
    return: ReturnType<QT["reconnectDB"]>;
  };

  "qt/start-app": {
    args: [];
    return: ReturnType<QT["startApp"]>;
  };
  "qt/stop-app": {
    args: [];
    return: ReturnType<QT["stopApp"]>;
  };
  "qt/get-data-directory": {
    args: [];
    return: ReturnType<QT["getDataDirectory"]>;
  };
  "qt/get-local-db-path": {
    args: [];
    return: ReturnType<QT["getLocalDBPath"]>;
  };
  "qt/get-app-db-path": {
    args: [];
    return: ReturnType<QT["getAppDBPath"]>;
  };
  "qt/set-flagfile": {
    args: [string];
    return: ReturnType<QT["setFlagFile"]>;
  };

  "qt/501": {
    args: [string];
    return: ReturnType<QT["fetch501Data"]>;
  };
  "qt/502": {
    args: [Fetch502DateInput];
    return: ReturnType<QT["fetch502Data"]>;
  };
  "qt/503": {
    args: [string];
    return: ReturnType<QT["fetch503Data"]>;
  };
  "qt/52a": {
    args: [string];
    return: ReturnType<QT["fetch52AData"]>;
  };
  "qt/53a": {
    args: [QTCHR53AInput];
    return: ReturnType<QT["fetch53AData"]>;
  };

  "qt/detections": {
    args: [FetchDetectionsInput];
    return: ReturnType<QT["fetchDetections"]>;
  };
  "qt/verifies": {
    args: [FetchQTVerifiesInput];
    return: ReturnType<QT["fetchVerifies"]>;
  };
  "qt/verifies/id": {
    args: [string];
    return: ReturnType<QT["fetchVerifyById"]>;
  };
  "qt/quartors": {
    args: [FetchQuartorsInput];
    return: ReturnType<QT["fetchQuartors"]>;
  };
  "qt/quartors/id": {
    args: [number];
    return: ReturnType<QT["fetchQuartorById"]>;
  };
  "qt/anniversary": {
    args: [AnniversaryInput];
    return: ReturnType<QT["anniversary"]>;
  };
  "qt/anniversary-detail": {
    args: [string];
    return: ReturnType<QT["anniversaryDetail"]>;
  };
  "qt/users": {
    args: [];
    return: ReturnType<QT["fetchUsers"]>;
  };
  "qt/upsert_users": {
    args: [UpsertUserInput];
    return: ReturnType<QT["upsertUsers"]>;
  };
  "qt/delete_users": {
    args: [number];
    return: ReturnType<QT["deleteUsers"]>;
  };
  "qt/get_config": {
    args: [];
    return: ReturnType<QT["getConfig"]>;
  };
  "qt/set_config": {
    args: [SetQTConfigInput];
    return: ReturnType<QT["setConfig"]>;
  };
  "qt/yiqiConfig/list": {
    args: [];
    return: ReturnType<QT["deviceConfigList"]>;
  };
  "qt/yiqiConfig/lib": {
    args: [SetYiqiConfigLibInput];
    return: ReturnType<QT["setDeviceConfigLib"]>;
  };
  "qt/yiqiConfig/flag": {
    args: [number];
    return: ReturnType<QT["setDeviceConfigFlag"]>;
  };
  "qt/dynamic/list": {
    args: [];
    return: ReturnType<QT["getDynamicList"]>;
  };
  "qt/dynamic/id": {
    args: [number];
    return: ReturnType<QT["getDynamicById"]>;
  };
}
