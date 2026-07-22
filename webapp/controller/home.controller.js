sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment"
], (Controller, Fragment) => {
    "use strict";

    return Controller.extend("pmapp.controller.home", {
        onInit() {
            debugger
            this.oModel = this.getOwnerComponent().getModel();
            this.loadKPI();
        },
        onBeforeRendering() {
            debugger

        },
        onAfterRendering() {
            debugger
        },
        loadKPI: function () {
            var aProducts = this.oModel.getProperty("/Products");

            var iTotal = aProducts.length;
            var iInStock = 0;
            var iOutOfStock = 0;
            var fTotalPrice = 0;

            aProducts.forEach(function (oProduct) {

                if (oProduct.UnitsInStock > 0) {
                    iInStock++;
                } else {
                    iOutOfStock++;
                }

                fTotalPrice += Number(oProduct.UnitPrice);

            });

            this.oModel.setProperty("/kpi", {
                totalProducts: iTotal,
                inStock: iInStock,
                outOfStock: iOutOfStock,
                avgPrice: (fTotalPrice / iTotal).toFixed(2)
            });

        },
        onAddProduct: function () {
            debugger
            this.loadAddProductFragment();

            this.oAddProductFragment.then(function (oDialog) {

                // reset data every time dialog opens
                var oNewProductModel = {
                    ProductID: "",
                    ProductName: "",
                    SupplierID: "",
                    CategoryID: "",
                    QuantityPerUnit: "",
                    UnitPrice: 0,
                    UnitsInStock: 0,
                    UnitsOnOrder: 0,
                    ReorderLevel: 0,
                    Discontinued: false
                };
                this.oModel.setProperty("/newProduct", oNewProductModel);


                oDialog.open();

            }.bind(this));
        },
        loadAddProductFragment: function () {

            if (!this.oAddProductFragment) {

                this.oAddProductFragment = Fragment.load({
                    id: this.getView().getId(),
                    name: "pmapp.view.fragment.addProduct",
                    controller: this
                }).then(function (oDialog) {

                    this.getView().addDependent(oDialog);

                    return oDialog;

                }.bind(this));

            }

        },
        onCloseAddProduct: function () {

            this.oAddProductFragment.then(function (oDialog) {
                oDialog.close();
            }.bind(this));

        },
        onSaveProduct: function () {
            var oNewProduct = this.oModel.getProperty("/newProduct");

            var aProducts = this.oModel.getProperty("/Products");

            aProducts.push(oNewProduct);

            this.loadKPI();
            this.onCloseAddProduct();

            sap.m.MessageToast.show("Product added successfully");
        },

        onUpdateProduct: function () {

            var oTable = this.byId("productTable");
            var aSelectedItems = oTable.getSelectedItems();

            if (aSelectedItems.length === 0) {
                sap.m.MessageToast.show("Select one product.");
                return;
            }

            var oContext = aSelectedItems[0].getBindingContext();


            this._selectedIndex = parseInt(
                oContext.getPath().split("/")[2],
                10
            );

            this._oSelectedProduct = oContext.getObject();

            var oUpdateData = {
                ProductID: this._oSelectedProduct.ProductID,
                ProductName: this._oSelectedProduct.ProductName,
                SupplierID: this._oSelectedProduct.SupplierID,
                CategoryID: this._oSelectedProduct.CategoryID,
                QuantityPerUnit: this._oSelectedProduct.QuantityPerUnit,
                UnitPrice: this._oSelectedProduct.UnitPrice,
                UnitsInStock: this._oSelectedProduct.UnitsInStock,
                Discontinued: this._oSelectedProduct.Discontinued
            };

            this.oModel.setProperty("/editProduct", oUpdateData);

            this.loadUpdateFragment();

            this.oUpdateFragment.then(function (oDialog) {
                oDialog.open();
            });
        },


        onSaveUpdateProduct: function () {

            var aProducts = this.oModel.getProperty("/Products");

            aProducts[this._selectedIndex] =
                this.oModel.getProperty("/editProduct");

            this.oModel.setProperty("/Products", aProducts);
            

            sap.m.MessageToast.show("Product Updated Successfully");

            this.onCloseUpdateDialog();
        },
        loadUpdateFragment: function () {

            if (!this.oUpdateFragment) {

                this.oUpdateFragment = Fragment.load({
                    id: this.getView().getId(),
                    name: "pmapp.view.fragment.editProduct",
                    controller: this
                }).then(function (oDialog) {

                    this.getView().addDependent(oDialog);

                    return oDialog;

                }.bind(this));

            }

        },


        onCloseUpdateDialog: function () {

            this.oUpdateFragment.then(function (oDialog) {
                oDialog.close();
            }.bind(this));

        },

        onDeleteProduct: function () {

            var oTable = this.byId("productTable");

            var aContexts = oTable.getSelectedContexts();

            if (!aContexts.length) {

                sap.m.MessageToast.show("Select product.");

                return;

            }

            var aProducts = this.oModel.getProperty("/Products");

            var oSelected = aContexts[0].getObject();

            var iIndex = aProducts.findIndex(function (oProduct) {

                return oProduct.ProductID === oSelected.ProductID;

            });

            if (iIndex > -1) {

                aProducts.splice(iIndex, 1);

            }

           

            this._loadKPIs();

            sap.m.MessageToast.show("Product deleted.");

        },

    });
});