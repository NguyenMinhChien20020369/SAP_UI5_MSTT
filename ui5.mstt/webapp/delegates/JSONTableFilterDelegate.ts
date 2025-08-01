/* eslint-disable require-await */
import FilterBarDelegate from "sap/ui/mdc/FilterBarDelegate";
import FilterField from "sap/ui/mdc/FilterField";
import JSONPropertyInfo from "ui5/mstt/model/metadata/JSONPropertyInfo";
import Element from "sap/ui/core/Element";
import type FilterBar from "sap/ui/mdc/FilterBar";

interface IPropertyInfo {
  key: string;
  path: string;
  label: string;
  dataType: any;
  required?: boolean;
  maxConditions?: number;
}

const JSONTableFilterDelegate: typeof FilterBarDelegate & {
  _createFilter: (
    sPropertyKey: string,
    oFilterBar: FilterBar,
    mPropertyBag: any
  ) => Promise<FilterField>;
  addItem: (
    oFilterBar: FilterBar,
    sPropertyKey: string,
    mPropertyBag: any
  ) => Promise<FilterField>;
} = Object.assign({}, FilterBarDelegate);

const createFilterField = async (
  sId: string,
  oProperty: IPropertyInfo,
  oFilterBar: FilterBar
): Promise<FilterField> => {
  const sPropertyKey = oProperty.key;

  return new FilterField(sId, {
    dataType: oProperty.dataType,
    conditions: `{$filters>/conditions/${sPropertyKey}}`,
    propertyKey: sPropertyKey,
    required: oProperty.required,
    label: oProperty.label,
    maxConditions: oProperty.maxConditions,
    delegate: {
      name: "sap/ui/mdc/field/FieldBaseDelegate",
      payload: {}
    }
  });
};

JSONTableFilterDelegate._createFilter = async function (
  sPropertyKey: string,
  oFilterBar: FilterBar,
  mPropertyBag: any
): Promise<FilterField> {
  const oProperty = JSONPropertyInfo.find(
    (oPI: IPropertyInfo) => oPI.key === sPropertyKey
  );

  if (!oProperty) {
    throw new Error(`PropertyInfo not found for key: ${sPropertyKey}`);
  }

  const sId = `${oFilterBar.getId()}--filter--${sPropertyKey}`;
  return Element.getElementById(sId) as FilterField ?? await createFilterField(sId, oProperty, oFilterBar);
};

JSONTableFilterDelegate.addItem = function (
  oFilterBar: FilterBar,
  sPropertyKey: string,
  mPropertyBag: any
): Promise<FilterField> {
  return Promise.resolve(
    this._createFilter(sPropertyKey, oFilterBar, mPropertyBag)
  );
};

export default JSONTableFilterDelegate;
