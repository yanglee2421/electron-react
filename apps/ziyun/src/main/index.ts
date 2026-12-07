import {
  browserWindowCreated$,
  secondInstance$,
  whenReady$,
  willQuit$,
  windowAllClosed$,
} from "#main/infra/app-rxjs";
import { electronApp, is, optimizer, platform } from "@electron-toolkit/utils";
import { asValue } from "awilix";
import dayjs from "dayjs";
import { app, Menu, protocol } from "electron";
import fs from "node:fs";
import path from "node:path";
import url from "node:url";
import {
  catchError,
  concat,
  EMPTY,
  filter,
  from,
  fromEventPattern,
  map,
  merge,
  mergeMap,
  Observable,
  partition,
  switchMap,
  take,
  takeUntil,
  tap,
} from "rxjs";
import { container } from "./features";
import * as cmdIPC from "./features/cmd/ipc";
import * as dbIPC from "./features/db/ipc";
import * as fuzhoudongIPC from "./features/fuzhoudong/ipc";
import * as guangzhoubeiIPC from "./features/guangzhoubei/ipc";
import * as guangzhoucheliangIPC from "./features/guangzhoucheliang/ipc";
import * as guangzhoujibaoduanIPC from "./features/guangzhoujibaoduan/ipc";
import * as hangzhoubeiIPC from "./features/hangzhoubei/ipc";
import * as hxzyIPC from "./features/hxzy/ipc";
import * as imageIPC from "./features/image/ipc";
import * as jtvIPC from "./features/jtv/ipc";
import * as khIPC from "./features/kh_hmis/ipc";
import * as kvIPC from "./features/kv/ipc";
import * as logIPC from "./features/logger/ipc";
import * as mdbIPC from "./features/mdb/ipc";
import * as plcIPC from "./features/plc/ipc";
import * as printerIPC from "./features/printer/ipc";
import * as qtIPC from "./features/qt/ipc";
import * as xmlIPC from "./features/xml/ipc";
import * as infraIPC from "./infra/ipc";

const __filename = url.fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const resource$ = new Observable((sub) => {
  const APP_DB_PATH = path.resolve(app.getPath("userData"), "db.db");
  container.register({ dbPath: asValue(APP_DB_PATH) });

  const { db } = container.cradle;
  const migrationsFolder = path.resolve(__dirname, "../../drizzle/db");
  db.migrate(migrationsFolder);

  const {
    cmd,
    qt,
    guangzhoubei,
    guangzhoucheliang,
    guangzhoujibaoduan,
    hangzhoubei,
    fuzhoudong,
    hxzy,
    image,
    jtv,
    kh,
    kv,
    logger,
    mdb,
    plc,
    printer,

    appProtocol,
    appTheme,
    appTray,
    appWindow,
  } = container.cradle;
  const infraUnIPC = infraIPC.registerIPCHandlers();

  const cmdUnIPC = cmdIPC.registerIPCHandlers(cmd);
  const dbUnIPC = dbIPC.registerIPCHandlers(db);
  const guangzhoubeiUnIPC = guangzhoubeiIPC.registerIPCHandlers(guangzhoubei);
  const guangzhoucheliangUnIPC = guangzhoucheliangIPC.ipc(guangzhoucheliang);
  const guangzhoujibaoduanUnIPC =
    guangzhoujibaoduanIPC.registerIPCHandlers(guangzhoujibaoduan);
  const hxzyUnIPC = hxzyIPC.registerIPCHandlers(hxzy);
  const imageUnIPC = imageIPC.registerIPCHandlers(image);
  const jtvUnIPC = jtvIPC.registerIPCHandlers(jtv);
  const khUnIPC = khIPC.registerIPCHandlers(kh);
  const kvUnIPC = kvIPC.registerIPCHandlers(kv);
  const logUnIPC = logIPC.registerIPCHandlers(logger);
  const mdbUnIPC = mdbIPC.registerIPCHandlers(mdb);
  const plcUnIPC = plcIPC.registerIPCHandlers(plc);
  const printerUnIPC = printerIPC.registerIPCHandlers(printer);
  const qtUnIPC = qtIPC.registerIPCHandlers(qt);
  const xmlUnIPC = xmlIPC.registerIPCHandlers();
  const fuzhoudongUnIPC = fuzhoudongIPC.registerIPCHandlers(fuzhoudong);
  const hangzhoubeiUnIPC = hangzhoubeiIPC.registerIPCHandlers(hangzhoubei);

  appProtocol.handle();
  void appTheme;
  void appTray;
  void appWindow;
  sub.next(container);

  return () => {
    container.dispose();

    infraUnIPC();

    cmdUnIPC();
    dbUnIPC();
    qtUnIPC();
    guangzhoubeiUnIPC();
    guangzhoucheliangUnIPC();
    guangzhoujibaoduanUnIPC();
    hxzyUnIPC();
    imageUnIPC();
    jtvUnIPC();
    khUnIPC();
    kvUnIPC();
    logUnIPC();
    mdbUnIPC();
    plcUnIPC();
    printerUnIPC();
    xmlUnIPC();
    fuzhoudongUnIPC();
    hangzhoubeiUnIPC();
  };
}).pipe(
  tap(() => {
    const { appWindow } = container.cradle;
    const openURL = process.argv.find((arg) => {
      return arg.startsWith("app-ziyun://");
    });

    if (openURL) {
      appWindow.show(openURL);
      return;
    }

    const { profile } = container.cradle;
    const trayEnabled = profile.state.trayEnabled;
    const openAtLogin = app.getLoginItemSettings().openAtLogin;
    const slientStartUp = openAtLogin && trayEnabled;

    if (!slientStartUp) {
      appWindow.show();
      return;
    }
  }),
  catchError((error) => {
    if (is.dev) {
      console.error(error);
    }

    const BACKUP_DB_PATH = path.resolve(
      app.getPath("desktop"),
      `db-backup-${dayjs().format("YYYY-MM-DD_HH-mm-ss")}.db`,
    );
    const APP_DB_PATH = container.cradle.dbPath;

    return concat(
      from(container.dispose()),
      from(fs.promises.cp(APP_DB_PATH, BACKUP_DB_PATH, { recursive: true })),
      from(fs.promises.rm(APP_DB_PATH, { recursive: true, force: true })),
    );
  }),
);

const showWindowWhenSecondInstance$ = secondInstance$.pipe(
  tap(([, argv]) => {
    const url = argv.find((arg) => arg.startsWith("app-ziyun://"));
    const { appWindow } = container.cradle;

    appWindow.show(url);
  }),
);

const showWindowWhenReady$ = browserWindowCreated$.pipe(
  map(([, win]) => win),
  tap((win) => {
    optimizer.watchWindowShortcuts(win);

    win.on("focus", () => {
      win.webContents.send("windowFocus");
    });
    win.on("blur", () => {
      win.webContents.send("windowBlur");
    });
  }),
  mergeMap((win) => {
    return fromEventPattern(
      (f) => win.on("ready-to-show", f),
      (f) => win.off("ready-to-show", f),
    ).pipe(
      take(1),
      tap(() => win.show()),
    );
  }),
);

const closeWindowToQuit$ = windowAllClosed$.pipe(
  filter(() => !platform.isMacOS),
  filter(() => !container.cradle.profile.state.trayEnabled),
  tap(() => app.quit()),
);

const lock$ = new Observable<boolean>((sub) => {
  /**
   * Avoid single instance in development version & production version
   */
  if (is.dev) {
    const USER_DATA_PATH_DEV = path.resolve(
      app.getPath("appData"),
      `./${app.getName()}-dev`,
    );
    app.setPath("userData", USER_DATA_PATH_DEV);
  }

  // Must be executed after userData changed
  const lock = app.requestSingleInstanceLock();

  sub.next(lock);

  return () => {
    app.releaseSingleInstanceLock();
  };
});
const [lockOk$, lockFailed$] = partition(lock$, (i) => i);

lockFailed$.subscribe(() => {
  console.warn("Another instance has been existed, this process will quit");
  app.quit();
});

lockOk$
  .pipe(
    tap(() => {
      if (is.dev) {
        app.setAsDefaultProtocolClient("app-ziyun", process.execPath, [
          path.resolve(process.argv[1]),
        ]);
      } else {
        app.setAsDefaultProtocolClient("app-ziyun");
      }

      /**
       * Disable GPU & Sandbox to avoid crash
       */
      // if (platform.isLinux) {
      //   app.disableHardwareAcceleration();
      // }

      Menu.setApplicationMenu(null);

      if (platform.isWindows) {
        electronApp.setAppUserModelId("com.electron");
      }

      protocol.registerSchemesAsPrivileged([
        {
          scheme: "ziyun",
          privileges: {
            secure: true,
            standard: true,
            supportFetchAPI: true,
            corsEnabled: true,
            stream: true,
          },
        },
      ]);
    }),
    switchMap(() => {
      return merge(
        closeWindowToQuit$,
        concat(whenReady$, showWindowWhenSecondInstance$),
        concat(whenReady$, showWindowWhenReady$),
        concat(whenReady$, resource$),
      );
    }),
    catchError((error) => {
      console.error(error);

      return EMPTY;
    }),
    takeUntil(willQuit$),
  )
  .subscribe();
