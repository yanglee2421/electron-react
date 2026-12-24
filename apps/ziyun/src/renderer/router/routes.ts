import { useProfileStore } from "#renderer/hooks/stores/useProfileStore";
import type { RouteObject } from "react-router";
import { DashLayout } from "./layout";
import { RootErrorBoundary, RootHydrateFallback, RootRoute } from "./root";

export const routes: RouteObject[] = [
  {
    children: [
      {
        path: "*",
        lazy: () => import("#renderer/pages/not-found/component"),
      },
      {
        children: [
          {
            path: "plc",
            lazy: () => import("#renderer/pages/plc/component"),
          },
          {
            id: "home",
            index: true,
            lazy: () => import("#renderer/pages/home/component"),
          },
          {
            id: "settings",
            path: "settings",
            lazy: () => import("#renderer/pages/settings"),
          },
          {
            id: "log",
            path: "log",
            lazy: () => import("#renderer/pages/log/component"),
          },
          {
            path: "md5_backup_image",
            lazy: () => import("#renderer/pages/md5_backup_image/component"),
          },
          {
            path: "lab",
            lazy: () => import("#renderer/pages/lab/component"),
          },
          {
            path: "minesweeper",
            lazy: () => import("#renderer/pages/minesweeper/component"),
          },
          {
            path: "detection",
            children: [
              {
                index: true,
                lazy: () => import("#renderer/pages/detection"),
              },
              {
                path: ":id",
                children: [
                  {
                    index: true,
                    lazy: () => import("#renderer/pages/detection_show"),
                  },
                  {
                    path: "chr52a",
                    lazy: () => {
                      return import("#renderer/pages/detection_chr52a/component");
                    },
                  },
                ],
              },
              {
                path: "chr53a",
                lazy: () => {
                  return import("#renderer/pages/detection_chr53a/component");
                },
              },
            ],
          },
          {
            path: "verify",
            children: [
              {
                index: true,
                lazy: () => import("#renderer/pages/verify"),
              },
              {
                path: ":id",
                children: [
                  {
                    index: true,
                    lazy: () => import("#renderer/pages/verify_show"),
                  },
                  {
                    path: "chr501",
                    lazy: () => import("#renderer/pages/verify_501/component"),
                  },
                ],
              },
            ],
          },
          {
            path: "quartors",
            children: [
              {
                index: true,
                lazy: () => import("#renderer/pages/quartors/component"),
              },
              {
                path: ":id",
                children: [
                  {
                    index: true,
                    lazy: () => import("#renderer/pages/quartors_show"),
                  },
                  {
                    path: "chr501",
                    lazy: () => {
                      return import("#renderer/pages/quartors_501/component");
                    },
                  },
                ],
              },
              {
                path: "chr502",
                lazy: () => import("#renderer/pages/quartors_502/component"),
              },
            ],
          },
          {
            path: "anniversary",
            children: [
              {
                index: true,
                lazy: () => import("#renderer/pages/anniversary/component"),
              },
              {
                path: ":id",
                children: [
                  {
                    index: true,
                    lazy: () => {
                      return import("#renderer/pages/anniversary_show/component");
                    },
                  },
                  {
                    path: "chr503",
                    lazy: () => {
                      return import("#renderer/pages/anniversary_503/component");
                    },
                  },
                ],
              },
            ],
          },
          {
            path: "hxzy",
            children: [
              {
                index: true,
                lazy: () => import("#renderer/pages/hxzy_hmis/component"),
              },
              {
                path: "setting",
                lazy: () => {
                  return import("#renderer/pages/hxzy_hmis_setting/component");
                },
              },
              {
                path: "verifies",
                lazy: () => import("#renderer/pages/hxzy_verifies/component"),
              },
            ],
          },
          {
            path: "jtv",
            children: [
              {
                index: true,
                lazy: () => import("#renderer/pages/jtv_hmis/component"),
              },
              {
                path: "setting",
                lazy: () => {
                  return import("#renderer/pages/jtv_hmis_setting/component");
                },
              },
            ],
          },
          {
            path: "jtv_guangzhoubei",
            children: [
              {
                index: true,
                lazy: () => import("#renderer/pages/guangzhoubei/component"),
              },
              {
                path: "setting",
                lazy: () => {
                  return import("#renderer/pages/guangzhoubei_setting/component");
                },
              },
            ],
          },
          {
            path: "jtv_guangzhoujibaoduan",
            children: [
              {
                index: true,
                lazy: () => {
                  return import("#renderer/pages/jtv_hmis_guangzhoujibaoduan/component");
                },
              },
              {
                path: "setting",
                lazy: () => {
                  return import("#renderer/pages/jtv_hmis_guangzhoujibaoduan_setting/component");
                },
              },
            ],
          },
          {
            path: "guangzhoucheliang",
            children: [
              {
                index: true,
                lazy: () => {
                  return import("#renderer/pages/guangzhoucheliang/component");
                },
              },
              {
                path: "setting",
                lazy: () => {
                  return import("#renderer/pages/guangzhoucheliang_setting/component");
                },
              },
            ],
          },
          {
            path: "kh",
            children: [
              {
                index: true,
                lazy: () => import("#renderer/pages/kh_hmis/component"),
              },
              {
                path: "detections",
                lazy: () => import("#renderer/pages/kh_detections/component"),
              },
              {
                path: "verify",
                lazy: () => import("#renderer/pages/kh_hmis_verify/component"),
              },
              {
                path: "quartor",
                lazy: () => import("#renderer/pages/kh_hmis_quartor/component"),
              },
              {
                path: "annual",
                lazy: () => import("#renderer/pages/kh_hmis_annual/component"),
              },
              {
                path: "setting",
                lazy: () => import("#renderer/pages/kh_hmis_setting/component"),
              },
            ],
          },
          {
            path: "fuzhoudong",
            children: [
              {
                path: "verify",
                lazy: () => {
                  return import("#renderer/pages/fuzhoudong_verify/component");
                },
              },
              {
                path: "quartor",
                lazy: () => {
                  return import("#renderer/pages/fuzhoudong_quartor/component");
                },
              },
              {
                path: "annual",
                lazy: () => {
                  return import("#renderer/pages/fuzhoudong_annual/component");
                },
              },
              {
                path: "setting",
                lazy: () => {
                  return import("#renderer/pages/fuzhoudong_setting/component");
                },
              },
            ],
          },
          {
            path: "hangzhoubei",
            children: [
              {
                path: "detection",
                lazy: () => {
                  return import("#renderer/pages/hangzhoubei_detection/component");
                },
              },
              {
                path: "verify",
                lazy: () => {
                  return import("#renderer/pages/hangzhoubei_verify/component");
                },
              },
              {
                path: "quartor",
                lazy: () => {
                  return import("#renderer/pages/hangzhoubei_quartor/component");
                },
              },
              {
                path: "annual",
                lazy: () => {
                  return import("#renderer/pages/hangzhoubei_annual/component");
                },
              },
              {
                path: "setting",
                lazy: () => {
                  return import("#renderer/pages/hangzhoubei_setting/component");
                },
              },
            ],
          },
          {
            path: "qt",
            children: [
              {
                children: [
                  {
                    index: true,
                    lazy: () => import("#renderer/pages/qt/component"),
                  },
                  {
                    path: "anniversary",
                    children: [
                      {
                        index: true,
                        lazy: () => {
                          return import("#renderer/pages/qt-anniversary/component");
                        },
                      },
                      {
                        path: ":id",
                        children: [
                          {
                            index: true,
                            lazy: () => {
                              return import("#renderer/pages/qt-anniversary-show/component");
                            },
                          },
                          {
                            path: "503",
                            lazy: () => {
                              return import("#renderer/pages/qt-503/component");
                            },
                          },
                        ],
                      },
                    ],
                  },
                  {
                    path: "verifies",
                    children: [
                      {
                        index: true,
                        lazy: () => {
                          return import("#renderer/pages/qt-verifies/component");
                        },
                      },
                      {
                        path: ":id",
                        children: [
                          {
                            index: true,
                            lazy: () => {
                              return import("#renderer/pages/qt-verifies-id/component");
                            },
                          },
                          {
                            path: "501",
                            lazy: () => {
                              return import("#renderer/pages/qt-501/component");
                            },
                          },
                        ],
                      },
                    ],
                  },
                  {
                    path: "quartors",
                    children: [
                      {
                        index: true,
                        lazy: () => {
                          return import("#renderer/pages/qt-quartors/component");
                        },
                      },
                      {
                        path: ":id",
                        children: [
                          {
                            path: "db_consistency",
                            lazy: () => {
                              return import("#renderer/pages/qt_db_consistency_print/component");
                            },
                          },
                        ],
                      },
                      {
                        path: "502",
                        lazy: () => import("#renderer/pages/qt-502/component"),
                      },
                      {
                        path: "false_positive",
                        lazy: () => {
                          return import("#renderer/pages/qt_false_positive_print/component");
                        },
                      },
                      {
                        path: "missed_rate",
                        lazy: () => {
                          return import("#renderer/pages/qt_missed_rate_print/component");
                        },
                      },
                      {
                        path: "repetitiveness",
                        lazy: () => {
                          return import("#renderer/pages/qt_repetitiveness_print/component");
                        },
                      },
                    ],
                  },
                  {
                    path: "detections",
                    children: [
                      {
                        index: true,
                        lazy: () => {
                          return import("#renderer/pages/qt-detections/component");
                        },
                      },
                      {
                        path: ":id",
                        children: [
                          {
                            path: "52a",
                            lazy: () => {
                              return import("#renderer/pages/qt-52a/component");
                            },
                          },
                        ],
                      },
                      {
                        path: "53a",
                        lazy: () => import("#renderer/pages/qt-53a/component"),
                      },
                    ],
                  },
                  {
                    path: "dynamic",
                    children: [
                      {
                        index: true,
                        lazy: () => {
                          return import("#renderer/pages/qt_dynamic/component");
                        },
                      },
                      {
                        path: ":id",
                        children: [
                          {
                            index: true,
                            lazy: () => {
                              return import("#renderer/pages/qt_dynamic_id/component");
                            },
                          },
                          {
                            path: "print",
                            lazy: () => {
                              return import("#renderer/pages/qt_dynamic_print/component");
                            },
                          },
                        ],
                        loader: async () => {},
                      },
                    ],
                    loader: () => {},
                  },
                ],
              },
            ],
          },
        ],
        Component: DashLayout,
      },
    ],
    Component: RootRoute,
    ErrorBoundary: RootErrorBoundary,
    HydrateFallback: RootHydrateFallback,
    loader: async () => {
      const has = useProfileStore.persist.hasHydrated();

      if (has) return;

      await new Promise<unknown>(useProfileStore.persist.onFinishHydration);
    },
  },
];
