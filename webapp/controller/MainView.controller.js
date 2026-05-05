sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/json/JSONModel"
], (Controller, Filter, FilterOperator, MessageToast, MessageBox, JSONModel) => {
    "use strict";

    return Controller.extend("demo.demo.controller.MainView", {

       onInit: function () {
            var oUiModel = new JSONModel({
                canApprove: false,
                canReject: false
            });

            this.getView().setModel(oUiModel, "ui");
        },

         onSelectionChange: function () {
            var oTable = this.byId("invoiceTable");
            var oSelectedItem = oTable.getSelectedItem();
            var oUiModel = this.getView().getModel("ui");

            if (!oSelectedItem) {
                oUiModel.setProperty("/canApprove", false);
                oUiModel.setProperty("/canReject", false);
                return;
            }

            var oContext = oSelectedItem.getBindingContext("invoice");
            var oData = oContext.getObject();
            var bPending = oData.Status === "Pending";

            oUiModel.setProperty("/canApprove", bPending);
            oUiModel.setProperty("/canReject", bPending);
        },



     onSearch: function (oEvent) {
            var sValue = oEvent.getParameter("newValue");
            var oTable = this.byId("invoiceTable");
            var oBinding = oTable.getBinding("items");

            if (!oBinding) {
                MessageBox.error("Table binding not found.");
                return;
            }

            if (!sValue) {
                oBinding.filter([]);
                return;
            }

            var oFilter = new Filter({
                filters: [
                    new Filter("InvoiceId", FilterOperator.Contains, sValue),
                    new Filter("Vendor", FilterOperator.Contains, sValue)
                ],
                and: false
            });

            oBinding.filter([oFilter]);
        },
      

   


     onApprove: function () {
            var oTable = this.byId("invoiceTable");
            var oSelectedItem = oTable.getSelectedItem();

            if (!oSelectedItem) {
                MessageBox.information("Please select an invoice first.");
                return;
            }

            var oContext = oSelectedItem.getBindingContext("invoice");
            var sPath = oContext.getPath();
            var oModel = oContext.getModel();
            var sStatus = oModel.getProperty(sPath + "/Status");

            if (sStatus !== "Pending") {
                MessageBox.information("Only pending invoices can be approved.");
                return;
            }

            oModel.setProperty(sPath + "/Status", "Approved");
            oModel.setProperty(sPath + "/State", "Success");

            this.getView().getModel("ui").setProperty("/canApprove", false);
            this.getView().getModel("ui").setProperty("/canReject", false);

            MessageToast.show("Invoice approved.");
        },

    onReject: function () {
            var oTable = this.byId("invoiceTable");
            var oSelectedItem = oTable.getSelectedItem();

            if (!oSelectedItem) {
                MessageBox.information("Please select an invoice first.");
                return;
            }

            var oContext = oSelectedItem.getBindingContext("invoice");
            var sPath = oContext.getPath();
            var oModel = oContext.getModel();
            var sStatus = oModel.getProperty(sPath + "/Status");

            if (sStatus !== "Pending") {
                MessageBox.information("Only pending invoices can be rejected.");
                return;
            }

            MessageBox.confirm("Do you want to reject this invoice?", {
                onClose: function (sAction) {
                    if (sAction === MessageBox.Action.OK) {
                        oModel.setProperty(sPath + "/Status", "Rejected");
                        oModel.setProperty(sPath + "/State", "Error");

                        this.getView().getModel("ui").setProperty("/canApprove", false);
                        this.getView().getModel("ui").setProperty("/canReject", false);

                        MessageToast.show("Invoice rejected.");
                    }
                }.bind(this)
            });
        },



        onReset: function () {
            var oTable = this.byId("invoiceTable");
            var oBinding = oTable.getBinding("items");

            oBinding.filter([]);
            oTable.removeSelections(true);
            this.byId("searchField").setValue("");

            this.getView().getModel("ui").setProperty("/canApprove", false);
            this.getView().getModel("ui").setProperty("/canReject", false);

            MessageToast.show("Search and selection reset.");
        }
    

    });
});