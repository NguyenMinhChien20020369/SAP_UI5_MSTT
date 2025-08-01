/* eslint-disable require-await */
import JSONTableDelegate from "ui5/mstt/delegates/JSONTableDelegate";
import Column from "sap/ui/mdc/table/Column";
import Text from "sap/m/Text";
import JSONPropertyInfo from "ui5/mstt/model/metadata/JSONPropertyInfo";
import Float from "sap/ui/model/type/Float";
import StringType from "sap/ui/model/type/String";
import Currency from "sap/ui/model/type/Currency";
import type Table from "sap/ui/mdc/Table";
import type PropertyInfo from "sap/ui/mdc/odata/v4/PropertyInfo";

interface IPropertyInfo {
  key: string;
  path: string;
  label: string;
  dataType: any;
}

const JSONTreeTableDelegate = Object.assign({}, JSONTableDelegate);

const createColumn = (sId: string, oPropertyInfo: IPropertyInfo): Column => {
  let oTextBindingInfo: any = {
    path: "clothing>" + oPropertyInfo.path,
    type: oPropertyInfo.dataType
  };

  if (oPropertyInfo.key === "price") {
    oTextBindingInfo = {
      parts: ['clothing>amount', 'clothing>currency'],
      type: new Currency()
    };
  }

  return new Column(sId, {
    propertyKey: oPropertyInfo.key,
    header: oPropertyInfo.label,
    template: new Text({ binding: oTextBindingInfo })
  });
};

JSONTreeTableDelegate.addItem = async (oTable: Table, sPropertyKey: string): Promise<Column> => {
  const oPropertyInfo = JSONPropertyInfo.find((oPI: IPropertyInfo) => oPI.key === sPropertyKey);
  if (!oPropertyInfo) {
    throw new Error(`PropertyInfo not found for key: ${sPropertyKey}`);
  }

  const sId = `${oTable.getId()}---col-${sPropertyKey}`;
  return createColumn(sId, oPropertyInfo);
};

export default JSONTreeTableDelegate;
