import { fetchQuartorById } from "#renderer/api/qt";
import { Loading } from "#renderer/components/Loading";
import {
  Cell,
  Col,
  PageHeader,
  ReportTitle,
  Row,
} from "#renderer/components/pdf";
import { of } from "#shared/functions/array";
import { CellHeightContext, styles } from "#shared/instances/styles";
import { FlawHelper } from "#shared/qt-flaw-helper";
import { Home } from "@mui/icons-material";
import { Alert, AlertTitle, Button } from "@mui/material";
import { Document, Page, PDFViewer, View } from "@react-pdf/renderer";
import { useQuery } from "@tanstack/react-query";
import type { schema } from "@yanglee2421/external-db";
import React from "react";
import { Link, useParams } from "react-router";

interface Direction {
  ct: RowData;
  xhc: RowData[];
  lz: RowData[];
  sCon: RowData | null;
}

const calcA = (value: number) => {
  return (100 * value) / 255;
};

const isNum = (value: unknown): value is number => {
  if (typeof value !== "number") {
    return false;
  }

  if (Number.isNaN(value)) {
    return false;
  }

  return true;
};

const resolveAAve = (rows: RowData[]) => {
  const everyNum = rows.every((row) => isNum(row.a));

  if (everyNum) {
    const sum = rows.reduce((sum, row) => {
      if (isNum(row.a)) {
        sum += row.a;
      }
      return sum;
    }, 0);

    const mean = sum / rows.length;
    rows.forEach((row) => row.setAAve(mean));
  }
};

const resolveSCon = (rows: RowData[]) => {
  let maxDeltaRow: RowData | null = null;

  for (const row of rows) {
    if (!isNum(row.deltaA)) {
      continue;
    }

    if (maxDeltaRow === null) {
      maxDeltaRow = row;
      continue;
    }

    const cDeltaA = maxDeltaRow.deltaA || -Infinity;
    const rowDeltaA = row.deltaA || -Infinity;

    if (rowDeltaA > cDeltaA) {
      maxDeltaRow = row;
      continue;
    }
  }

  return maxDeltaRow;
};

type FlawType = typeof schema.verifiesData.$inferSelect;

class RowData {
  readonly a: number | null = null;
  private _aAve: number | null = null;
  private _deltaA: number | null = null;
  private _sCon: number | null = null;

  get aAve() {
    return this._aAve;
  }
  get deltaA() {
    return this._deltaA;
  }
  get sCon() {
    return this._sCon;
  }

  constructor(flaw?: FlawType | null) {
    const fFWValue = flaw?.fFWValue;

    if (typeof fFWValue === "number") {
      this.a = calcA(fFWValue);
    }
  }

  setAAve(value: number) {
    this._aAve = value;

    if (!isNum(this.a)) {
      return;
    }

    this._deltaA = Math.abs(this.a - value);

    if (!isNum(this.aAve)) {
      return;
    }

    this._sCon = Math.abs(20 * Math.log10(this.a / this.aAve));
  }
}

interface NumberCellProps {
  value: number | null;
  precision?: number;
  height?: number;
}
const NumberCell = (props: NumberCellProps) => {
  const { value, precision = 1, height } = props;

  return (
    <Cell height={height}>
      {typeof value === "number" ? value.toFixed(precision) : ""}
    </Cell>
  );
};

export const Component = () => {
  const RowHeight = React.use(CellHeightContext);

  const params = useParams();
  const query = useQuery(fetchQuartorById(+params.id!));

  const renderQuery = () => {
    if (query.isPending) {
      return <Loading />;
    }

    if (query.isError) {
      return (
        <Alert>
          <AlertTitle>错误</AlertTitle>
          {query.error.message}
          <div></div>
          <Button
            component={Link}
            to={{ pathname: "/" }}
            variant="contained"
            color="error"
            sx={{ mt: 1 }}
            startIcon={<Home />}
          >
            回到首页
          </Button>
        </Alert>
      );
    }

    const { datas } = query.data;
    const helper = new FlawHelper(datas);
    const lCt = new RowData(helper.leftCt);
    const rCt = new RowData(helper.rightCt);
    const lXhc = helper.leftXhc.map((flaw) => new RowData(flaw));
    const rXhc = helper.rightXhc.map((flaw) => new RowData(flaw));
    const lLz = helper.leftLz.map((flaw) => new RowData(flaw));
    const rLz = helper.rightLz.map((flaw) => new RowData(flaw));

    // CT
    if (isNum(lCt.a)) {
      lCt.setAAve(lCt.a);
    }
    if (isNum(rCt.a)) {
      rCt.setAAve(rCt.a);
    }

    // XHC
    resolveAAve(lXhc);
    resolveAAve(rXhc);
    resolveAAve(lLz);
    resolveAAve(rLz);

    // S Con
    const lSCon = resolveSCon([lCt, ...lXhc, ...lLz]);
    const rSCon = resolveSCon([rCt, ...rXhc, ...rLz]);

    // Left Right

    const directions: Direction[] = [
      // Left
      {
        ct: lCt,
        xhc: lXhc,
        lz: lLz,
        sCon: lSCon,
      },
      // Right
      {
        ct: rCt,
        xhc: rXhc,
        lz: rLz,
        sCon: rSCon,
      },
    ];

    return (
      <PDFViewer
        showToolbar
        style={{ width: "100%", height: "100%", border: 0, flex: 1 }}
      >
        <Document
          title="CHR503"
          creator="超声波自动探伤机"
          producer="武铁紫云接口面板"
        >
          <Page size={"A4"} style={[styles.page]}>
            <PageHeader>辆货统-503</PageHeader>
            <View>
              <ReportTitle>
                铁路货车轮轴B/C型显示超声波自动探伤系统灵敏度一致性评定记录
              </ReportTitle>
              <View style={[styles.borderBL]}>
                <Row>
                  {directions.map((direction, i) => (
                    <Col key={i}>
                      <Row>
                        <Col width={36}>
                          <Cell>板卡</Cell>
                          <Cell height={RowHeight * 15}>左</Cell>
                          <Cell>Scon</Cell>
                        </Col>
                        <Col>
                          <Row>
                            <Col>
                              <Cell>部位</Cell>
                              <Cell>穿透</Cell>
                              <Cell height={RowHeight * 3}>卸荷槽</Cell>
                              <Cell height={RowHeight * 11}>轮座</Cell>
                            </Col>
                            <Col>
                              <Cell>编号</Cell>
                              {[1, 3, 11].map((count) => {
                                return of(count).map((i) => (
                                  <Cell key={i}>{i}</Cell>
                                ));
                              })}
                            </Col>
                            <Col>
                              <Cell>波幅</Cell>
                              <NumberCell value={direction.ct.a} />
                              {direction.xhc.map((row, index) => {
                                return <NumberCell key={index} value={row.a} />;
                              })}
                              {direction.lz.map((row, index) => {
                                return <NumberCell key={index} value={row.a} />;
                              })}
                            </Col>
                            <Col>
                              <Cell>A’ave</Cell>
                              <NumberCell value={direction.ct.aAve} />
                              <NumberCell
                                height={RowHeight * 3}
                                value={direction.xhc.at(0)?.aAve || null}
                              />
                              <NumberCell
                                height={RowHeight * 11}
                                value={direction.lz.at(0)?.aAve || null}
                              />
                            </Col>
                            <Col>
                              <Cell>ΔA</Cell>
                              <NumberCell value={direction.ct.deltaA} />
                              {direction.xhc.map((row, index) => {
                                return (
                                  <NumberCell key={index} value={row.deltaA} />
                                );
                              })}
                              {direction.lz.map((row, index) => {
                                return (
                                  <NumberCell key={index} value={row.deltaA} />
                                );
                              })}
                            </Col>
                            <Col>
                              <Cell>S’con</Cell>
                              <NumberCell value={direction.ct.sCon} />
                              {direction.xhc.map((row, index) => {
                                return (
                                  <NumberCell
                                    key={index}
                                    value={row.sCon}
                                    precision={2}
                                  />
                                );
                              })}
                              {direction.lz.map((row, index) => {
                                return (
                                  <NumberCell
                                    key={index}
                                    value={row.sCon}
                                    precision={2}
                                  />
                                );
                              })}
                            </Col>
                          </Row>
                          <NumberCell
                            value={direction.sCon?.sCon || null}
                            precision={2}
                          />
                        </Col>
                      </Row>
                    </Col>
                  ))}
                </Row>
                <Row>
                  <Col width={36}>
                    <Cell>结果</Cell>
                  </Col>
                  <Col>
                    <Cell>合格</Cell>
                  </Col>
                </Row>
              </View>
            </View>
          </Page>
        </Document>
      </PDFViewer>
    );
  };

  return renderQuery();
};
