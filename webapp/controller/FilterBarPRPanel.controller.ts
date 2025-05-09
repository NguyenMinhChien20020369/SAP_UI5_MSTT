import Controller from "sap/ui/core/mvc/Controller";
import Filter from "sap/ui/model/Filter";
import JSONModel from "sap/ui/model/json/JSONModel";
import ODataModel from 'sap/ui/model/odata/v2/ODataModel';

export default class FilterBarPRPanel extends Controller {
    private oModel: ODataModel | null = null;

    public onInit(): void {
        this.oModel = this.getOwnerComponent().getModel("odataModel") as ODataModel;
        this.getView()?.setModel(this.oModel);

        const oSmartFilterBar = this.getView()?.byId("filterbar") as any;

        // if (typeof oSmartFilterBar.getFilters()[0]?.getValue1() !== "string") {
        //     // Lắng nghe sự kiện filterChange
        //     oSmartFilterBar.attachFilterChange(this.onFilterChange.bind(this));
        // }


        // Gọi hàm tải ảnh
        // this.downloadImage();
    }

    public onExit(): void {
        // Clean up references
        this.oModel.destroy();
        this.oModel = null;
    }

    private onFilterChange(oEvent: any): void {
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
}