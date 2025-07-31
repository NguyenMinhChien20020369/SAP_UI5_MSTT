import Controller from "sap/ui/core/mvc/Controller";
import Filter from "sap/ui/model/Filter";
import JSONModel from "sap/ui/model/json/JSONModel";
import ODataModel from 'sap/ui/model/odata/v2/ODataModel';
import puppeteer from 'puppeteer';
import FilterBar from "sap/ui/comp/filterbar/FilterBar";
import Table from "sap/m/Table";
import FilterItem from "sap/ui/comp/filterbar/FilterItem";
import FilterGroupItem from "sap/ui/comp/filterbar/FilterGroupItem";
import FilterOperator from "sap/ui/model/FilterOperator";
import ListBinding from "sap/ui/model/ListBinding";
import Label from "sap/m/Label";
import PersonalizableInfo from "sap/ui/comp/smartvariants/PersonalizableInfo";
import SmartVariantManagement from "sap/ui/comp/smartvariants/SmartVariantManagement";

export default class FilterBarPRPanel extends Controller {
    private oModel: ODataModel | null = null;
    private oSmartVariantManagement!: SmartVariantManagement;
    private oFilterBar!: FilterBar;
    private oTable!: Table;
    private oExpandedLabel!: Label;
    private oSnappedLabel!: Label;

    public onInit(): void {
        this.oModel = this.getOwnerComponent().getModel("odataModel") as ODataModel;
        this.getView()?.setModel(this.oModel);

        this.applyData = this.applyData.bind(this);
        this.fetchData = this.fetchData.bind(this);
        this.getFiltersWithValues = this.getFiltersWithValues.bind(this);

        this.oSmartVariantManagement = this.byId("svm") as SmartVariantManagement;
        this.oExpandedLabel = this.byId("expandedLabel") as Label;
        this.oSnappedLabel = this.byId("snappedLabel") as Label;
        this.oFilterBar = this.getView().byId("filterbar") as FilterBar;
        this.oTable = this.getView().byId("table") as Table;

        this.oFilterBar.registerFetchData(this.fetchData);
        this.oFilterBar.registerApplyData(this.applyData);
        this.oFilterBar.registerGetFiltersWithValues(this.getFiltersWithValues);

        const oPersInfo = new PersonalizableInfo({
            type: "filterBar",
            keyName: "persistencyKey",
            dataSource: "",
            control: this.oFilterBar
        });
        this.oSmartVariantManagement.addPersonalizableControl(oPersInfo);
        this.oSmartVariantManagement.initialise(() => { }, this.oFilterBar);

        const oSmartFilterBar = this.getView()?.byId("filterbar") as any;

        // if (typeof oSmartFilterBar.getFilters()[0]?.getValue1() !== "string") {
        //     // Lắng nghe sự kiện filterChange
        //     oSmartFilterBar.attachFilterChange(this.onFilterChange.bind(this));
        // }


        // Gọi hàm tải ảnh
        // this.downloadImage();
        this.oModel.attachRequestSent((oEvent: any) => {
            const oRequest = oEvent.getParameter("request");
            console.log("Request sent:", oRequest);

        })
        this.getXCsrfToken();
    }

    public onExit(): void {
        // Clean up references
        this.oModel.destroy();
        this.oModel = null;
        this.oSmartVariantManagement = null!;
        this.oExpandedLabel = null!;
        this.oSnappedLabel = null!;
        this.oFilterBar = null!;
        this.oTable = null!;
    }

    private onFilterChange1(oEvent: any): void {
        const oSmartFilterBar = oEvent.getSource();
        const aFilters = oSmartFilterBar.getFilters();

        // Tìm và định dạng lại bộ lọc ngày
        aFilters.forEach((oFilter: Filter) => {
            if (oFilter.getPath() === "Erdat") {
                aFilters[0] = new Filter({
                    // path: oFilter.getPath(),
                    path: "Erdat",
                    value1: this.formatDate(oFilter.getValue1()),
                    value2: this.formatDate(oFilter.getValue2()),
                    operator: oFilter.getOperator()
                })
            }
        });

        console.log(aFilters);
        if (oSmartFilterBar.getFilters()[0] !== aFilters[0]) {
            oSmartFilterBar.setFilterData({ filters: aFilters });
        }
        console.log(aFilters);
    }

    onFilterChange(): void {
        this._updateLabelsAndTable();
    }

    onAfterVariantLoad(): void {
        this._updateLabelsAndTable();
    }

    private formatDate(oDate: Date): string {
        if (!oDate) return "";
        const year = oDate.getFullYear();
        const month = String(oDate.getMonth() + 1).padStart(2, "0");
        const day = String(oDate.getDate()).padStart(2, "0");
        return `${year}${month}${day}`; // Trả về định dạng YYYYMMDD
    }

    private async downloadImage(): Promise<void> {
        const url = `/sap/opu/odata/sap/ZODATA_MSTT_SP1_SRV/UploadTempSet(ObjectKey='GMS25.03.26.001.TEMP6',Magms='GMS25.03.26.001')/$value`;

        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': `Basic ${btoa('username:password')}`, // Thay username:password bằng thông tin xác thực của bạn
                    'Accept': 'application/octet-stream', // Đảm bảo tải ảnh ở định dạng binary
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const blob = await response.blob();

            const headersF = response.headers.get('content-disposition');
            const result = headersF.split(/["]/);

            const headersT = response.headers.get('content-type');
            const result2 = headersT.split(/[/]/);

            const urlObject = URL.createObjectURL(blob);


            // Chuyển đổi và in kết quả
            const result1 = this.base64ToUtf8(result[1]);


            // Tạo một thẻ <a> để tải về
            const a = document.createElement('a');
            a.href = urlObject;
            a.download = `${result1}.${result2[1]}`; // Tên file bạn muốn tải về
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

            console.log('Image downloaded successfully!');
        } catch (error) {
            console.error('Error while downloading the image:', error);
        }
    }

    // Hàm chuyển đổi từ Base64 sang chuỗi Unicode (tiếng Việt)
    private base64ToUtf8(base64Str: string): string {
        // Giải mã Base64 thành chuỗi nhị phân
        const binaryString = atob(base64Str);

        // Chuyển nhị phân sang chuỗi Unicode
        const decoder = new TextDecoder("utf-8");
        const binaryData = Uint8Array.from(binaryString, char => char.charCodeAt(0));
        return decoder.decode(binaryData);
    }

    private async getXCsrfToken(): Promise<void> {

        const url = `/sap/opu/odata/sap/ZODATA_EXNCC_SP5_SRV/$metadata`;

        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': `Basic ${btoa('username:password')}`, // Thay username:password bằng thông tin xác thực của bạn
                    'x-csrf-token': 'fetch'
                    // 'Accept': 'application/octet-stream', // Đảm bảo tải ảnh ở định dạng binary
                },
                credentials: 'include'
            });

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const blob = await response.blob();

            const headersF = response.headers;
            // const result = headersF.split(/["]/);

            const headersT = response.headers.get('x-csrf-token');
            // const result2 = headersT.split(/[/]/);

            console.log('Cookies in Request Header:', document.cookie);

            const urlObject = URL.createObjectURL(blob);

            console.log('set-cookie: ', headersF);
            console.log('x-csrf-token: ', headersT);
        } catch (error) {
            console.error('Error:', error);
        }
    }

    fetchData(): object[] {
        return this.oFilterBar.getAllFilterItems(true).map((oFilterItem: FilterItem) => {
            const control = oFilterItem.getControl() as any;
            return {
                // groupName: oFilterItem.getGroupName(),
                fieldName: oFilterItem.getName(),
                fieldData: control.getSelectedKeys()
            };
        });
    }

    applyData(p1: string, p2: string): void {
        try {
            const aData = JSON.parse(p2); // p2 là JSON chứa mảng dữ liệu
            aData.forEach((oDataObject: any) => {
                const oControl = this.oFilterBar.determineControlByName(
                    oDataObject.fieldName,
                    oDataObject.groupName
                ) as any;
                oControl.setSelectedKeys(oDataObject.fieldData);
            });
        } catch (error) {
            console.error("Error applying data:", error);
        }
    }


    getFiltersWithValues(): FilterGroupItem[] {
        return this.oFilterBar.getFilterGroupItems().filter((oItem: FilterGroupItem) => {
            const control = oItem.getControl() as any;
            return control?.getSelectedKeys?.().length > 0;
        });
    }

    onSelectionChange(oEvent: Event): void {
        this.oSmartVariantManagement.currentVariantSetModified(true);
        this.oFilterBar.fireFilterChange();
    }

    onSearch(): void {
        const aTableFilters = this.oFilterBar.getFilterGroupItems().reduce((aResult: Filter[], oItem: FilterGroupItem) => {
            const control = oItem.getControl() as any;
            const aSelectedKeys = control.getSelectedKeys?.();
            var aFilters;
            if (aSelectedKeys === undefined) {

                if (oItem.getName() === "Erdat") {
                    const dateValue = control.mProperties.dateValue; // Date object
                    const secondDateValue = control.mProperties.secondDateValue; // Date object

                    function formatDate(date: Date): string {
                        if (!date) return "";
                        const year = date.getFullYear();
                        const month = String(date.getMonth() + 1).padStart(2, "0");
                        const day = String(date.getDate()).padStart(2, "0");
                        return `${year}${month}${day}`;
                    }

                    const fromDate = formatDate(dateValue);         // "20250610"
                    const toDate = formatDate(secondDateValue);
                    aFilters =
                        [new Filter({
                            path: oItem.getName(),
                            operator: FilterOperator.BT,
                            value1: fromDate,
                            value2: toDate
                        })];
                } else {
                    aFilters =
                        [new Filter({
                            path: oItem.getName(),
                            operator: FilterOperator.EQ,
                            value1: control.mProperties.value,
                        })];
                }

                if (control.mProperties.value !== "") {
                    aResult.push(new Filter({
                        filters: aFilters,
                        and: false
                    }));
                }
            } else {
                aFilters = aSelectedKeys?.map((sKey: string) =>
                    new Filter({
                        path: oItem.getName(),
                        operator: FilterOperator.EQ,
                        value1: sKey
                    })
                );
            }
            if (aSelectedKeys?.length > 0) {
                aResult.push(new Filter({
                    filters: aFilters,
                    and: false
                }));
            }
            return aResult;
        }, [] as Filter[]);
        (this.oTable.getBinding("items") as ListBinding)?.filter(aTableFilters);
        this.oTable.setShowOverlay(false);
    }

    getFormattedSummaryText(): string {
        const aFiltersWithValues = this.oFilterBar.retrieveFiltersWithValues();
        if (aFiltersWithValues.length === 0) {
            return "No filters active";
        }
        return `${aFiltersWithValues.length} filter${aFiltersWithValues.length > 1 ? "s" : ""} active: ${aFiltersWithValues.join(", ")}`;
    }

    getFormattedSummaryTextExpanded(): string {
        const aFiltersWithValues = this.oFilterBar.retrieveFiltersWithValues();
        if (aFiltersWithValues.length === 0) {
            return "No filters active";
        }

        let sText = `${aFiltersWithValues.length} filter${aFiltersWithValues.length > 1 ? "s" : ""} active`;
        // const aNonVisibleFiltersWithValues = this.oFilterBar.retrieveNonVisibleFiltersWithValues();
        // if (aNonVisibleFiltersWithValues?.length > 0) {
        //   sText += ` (${aNonVisibleFiltersWithValues.length} hidden)`;
        // }

        return sText;
    }

    private _updateLabelsAndTable(): void {
        this.oExpandedLabel.setText(this.getFormattedSummaryTextExpanded());
        this.oSnappedLabel.setText(this.getFormattedSummaryText());
        this.oTable.setShowOverlay(true);
    }
}