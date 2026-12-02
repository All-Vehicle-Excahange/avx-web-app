import DashboardLayout from "@/components/features/consult/details/dashboard/DashboardLayout";
import VehicleToolsComponent from "@/components/features/consult/details/dashboard/VehicleToolsComponent";
import React from "react";

function vehicleTools() {
  return (
    <DashboardLayout>
      <VehicleToolsComponent />
    </DashboardLayout>
  );
}

vehicleTools.fullWidth = true;

export default vehicleTools;
