import { create } from "zustand";

export const useCompareStore = create((set, get) => ({
    isOpen: false,
    selectedVehicle: null,
    isVehicleDetails: false,
    compareVehicles: [],
    
    // Actions
    openCompare: (isDetails = false, vehicle = null) => set((state) => ({ 
        isOpen: true, 
        isVehicleDetails: isDetails,
        selectedVehicle: vehicle || state.selectedVehicle 
    })),
    closeCompare: () => set({ isOpen: false }),
    clearCompare: () => set({ compareVehicles: [], isOpen: false }),
    removeFromCompare: (id) => set((state) => ({
        compareVehicles: state.compareVehicles.filter(v => v.id !== id)
    })),
    toggleCompare: () => set((state) => ({ isOpen: !state.isOpen })),
    setSelectedVehicle: (vehicle) => set({ selectedVehicle: vehicle }),
    
    addToCompare: (vehicle) => {
        const { compareVehicles } = get();
        const exists = compareVehicles.find(v => v.id === vehicle.id);
        
        if (exists) {
            set({ compareVehicles: compareVehicles.filter(v => v.id !== vehicle.id) });
            return;
        }

        if (compareVehicles.length >= 4) return;
        set({ compareVehicles: [...compareVehicles, vehicle] });
    }
}));
