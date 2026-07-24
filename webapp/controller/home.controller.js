sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
  ],
  (Controller, Filter, FilterOperator) => {
    "use strict";

    return Controller.extend("pmappodata.controller.home", {
      onInit() {
        this.oModel = this.getOwnerComponent().getModel("productModel");
        this.oServiceModel = this.getOwnerComponent().getModel();
        this._loadKPIs();
      },
      _loadKPIs: function () {
        return new Promise(
          function (resolve, reject) {
            this.oServiceModel.read("/Products", {
              success: function (oData) {
                var aProducts = oData.results;

                var total = aProducts.length;
                var inStock = 0;
                var outOfStock = 0;
                var totalPrice = 0;

                aProducts.forEach(function (oProduct) {
                  if (oProduct.UnitsInStock > 0) {
                    inStock++;
                  } else {
                    outOfStock++;
                  }

                  totalPrice += Number(oProduct.UnitPrice);
                });

                this.oModel.setProperty("/totalProducts", total);
                this.oModel.setProperty("/inStock", inStock);
                this.oModel.setProperty("/outOfStock", outOfStock);
                this.oModel.setProperty(
                  "/avgPrice",
                  (totalPrice / total).toFixed(2),
                );

                resolve(oData);
              }.bind(this),

              error: function (oError) {
                reject(oError);
              },
            });
          }.bind(this),
        );
      },
      onSearch: function (oEvent) {
        const sQuery = oEvent.getParameter("newValue");

        const oBinding = this.byId("productTable").getBinding("items");

        const aFilters = [];

        // String fields
        aFilters.push(
          new Filter("ProductName", FilterOperator.Contains, sQuery),
          new Filter("QuantityPerUnit", FilterOperator.Contains, sQuery),
        );

        // Numeric fields
        if (!isNaN(sQuery) && sQuery !== "") {
          const iValue = Number(sQuery);

          aFilters.push(
            new Filter("ProductID", FilterOperator.EQ, iValue),
            new Filter("SupplierID", FilterOperator.EQ, iValue),
            new Filter("CategoryID", FilterOperator.EQ, iValue),
            new Filter("UnitPrice", FilterOperator.EQ, iValue),
            new Filter("UnitsInStock", FilterOperator.EQ, iValue),
            new Filter("UnitsOnOrder", FilterOperator.EQ, iValue),
            new Filter("ReorderLevel", FilterOperator.EQ, iValue),
          );
        }

        oBinding.filter(
          new Filter({
            filters: aFilters,
            and: false,
          }),
        );
      },
      onGroupByStock: function () {
        this.onGroup("UnitsInStock");
      },

      onGroupByCategory: function () {
        this.onGroup("CategoryID");
      },

      onGroupBySupplier: function () {
        this.onGroup("SupplierID");
      },
      onGroup: function (sProperty) {
        const oBinding = this.byId("productTable").getBinding("items");

        const oSorter = new sap.ui.model.Sorter(sProperty, false, function (
          oContext,
        ) {
          switch (sProperty) {
            case "UnitsInStock":
              const bInStock = oContext.getProperty("UnitsInStock") > 0;

              return {
                key: bInStock ? "IN_STOCK" : "OUT_OF_STOCK",
                text: bInStock ? "In Stock" : "Out Of Stock",
              };

            case "CategoryID":
              return {
                key: oContext.getProperty("CategoryID"),
                text: "Category " + oContext.getProperty("CategoryID"),
              };

            case "SupplierID":
              return {
                key: oContext.getProperty("SupplierID"),
                text: "Supplier " + oContext.getProperty("SupplierID"),
              };

            default:
              return {
                key: oContext.getProperty(sProperty),
                text: oContext.getProperty(sProperty),
              };
          }
        });

        oBinding.sort(oSorter);
      },
      onProductPress: function (oEvent) {
        var oItem = oEvent.getSource();
        var oContext = oItem.getBindingContext();

        var sProductId = oContext.getProperty("ProductID");

        this.getOwnerComponent().getRouter().navTo("productDetail", {
          productId: sProductId,
        });
      },
    });
  },
);
