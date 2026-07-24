sap.ui.define([
    "sap/ui/core/mvc/Controller",
], function (Controller) {
    "use strict";

    return Controller.extend("productmanagement.controller.productDetail", {

        onInit: function () {
            this.getOwnerComponent()
                .getRouter()
                .getRoute("productDetail")
                .attachPatternMatched(this._onObjectMatched, this);
        },

        _onObjectMatched: function (oEvent) {

            var sProductId =
                oEvent.getParameter("arguments").productId;

            this.getView().bindElement({
                path : `/Products(${sProductId})`,
                parameters: {
					expand: "Supplier"
				},
            }
            );
        },
        onNavBack: function () {
            
            this.getOwnerComponent()
           
                .getRouter()
           
                .navTo("Routehome", {}, true);
           
        }



    });
});