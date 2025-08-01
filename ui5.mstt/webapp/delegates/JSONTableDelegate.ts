/* eslint-disable require-await */
import TableDelegate from "sap/ui/mdc/TableDelegate";
import Column from "sap/ui/mdc/table/Column";
import Text from "sap/m/Text";
import JSONPropertyInfo from "ui5/mstt/model/metadata/JSONPropertyInfo";
import JSONTableFilterDelegate from "ui5/mstt/delegates/JSONTableFilterDelegate";
import type MDCBaseTable from "sap/ui/mdc/Table";
import type { AggregationBindingInfo } from "sap/ui/base/ManagedObject";

interface IPropertyInfo {
  key: string;
  path: string;
  label: string;
  dataType: any;
}

const JSONTableDelegate: typeof TableDelegate & {
  fetchProperties: () => Promise<IPropertyInfo[]>;
  getFilterDelegate: () => typeof JSONTableFilterDelegate;
  addItem: (oTable: MDCBaseTable, sPropertyKey: string) => Promise<Column>;
  updateBindingInfo: (oTable: MDCBaseTable, oBindingInfo: AggregationBindingInfo) => void;
} = Object.assign({}, TableDelegate);

JSONTableDelegate.fetchProperties = async (): Promise<IPropertyInfo[]> => {
  return JSONPropertyInfo.filter((oPI: IPropertyInfo) => oPI.key !== "$search");
};

JSONTableDelegate.getFilterDelegate = (): typeof JSONTableFilterDelegate => {
  return JSONTableFilterDelegate;
};

const createColumn = (sId: string, oPropertyInfo: IPropertyInfo): Column => {
  return new Column(sId, {
    propertyKey: oPropertyInfo.key,
    header: oPropertyInfo.label,
    template: new Text({
      text: {
        path: "mountains>" + oPropertyInfo.path,
        type: oPropertyInfo.dataType
      }
    })
  });
};

JSONTableDelegate.addItem = async (oTable: MDCBaseTable, sPropertyKey: string): Promise<Column> => {
  const oPropertyInfo = JSONPropertyInfo.find((oPI: IPropertyInfo) => oPI.key === sPropertyKey);
  if (!oPropertyInfo) {
    throw new Error(`PropertyInfo not found for key: ${sPropertyKey}`);
  }
  const sId = `${oTable.getId()}---col-${sPropertyKey}`;
  return createColumn(sId, oPropertyInfo);
};

JSONTableDelegate.updateBindingInfo = (
  oTable: MDCBaseTable,
  oBindingInfo: AggregationBindingInfo
): void => {
  TableDelegate.updateBindingInfo.call(JSONTableDelegate, oTable, oBindingInfo);
  oBindingInfo.path = oTable.getPayload().bindingPath;
};

export default JSONTableDelegate;
