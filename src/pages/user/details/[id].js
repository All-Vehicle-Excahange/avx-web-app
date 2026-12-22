import UserDetails from "@/components/features/user/UserDetails";
import Navbar from "@/components/layout/Navbar";
import React, { useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import ProtectedRoute from "@/components/features/consult/details/dashboard/ProtectedRoute";
import InspectionCouponPopup from "@/components/features/VehiclDetail/InspectionCouponPopup";
import { generateInspectionCoupon } from "@/services/inspection.service";

function Index({ initialTab }) {
    const router = useRouter();
    const { query, isReady } = router;
    const id = (isReady && query.id) ? query.id : (initialTab || "");
    const [pendingCoupon, setPendingCoupon] = useState(null);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const shouldGenerate = sessionStorage.getItem("shouldGenerateInspectionCoupon");
        if (shouldGenerate === "true") {
            sessionStorage.removeItem("shouldGenerateInspectionCoupon");
            generateInspectionCoupon()
                .then((res) => {
                    const couponData = res?.data || res;
                    if (couponData?.code) {
                        setPendingCoupon(couponData);
                    }
                })
                .catch((err) => {
                    console.error("Failed to generate inspection coupon:", err);
                });
            return;
        }

        const raw = sessionStorage.getItem("pendingInspectionCoupon");
        if (raw) {
            sessionStorage.removeItem("pendingInspectionCoupon");
            try {
                const parsed = JSON.parse(raw);
                if (parsed?.code) {
                    setPendingCoupon(parsed);
                }
            } catch {
                // ignore invalid JSON
            }
        }
    }, [id]);

    const tabTitles = {
        myvehicle: "My Vehicles",
        inventory: "My Vehicles",
        "received-inquiries": "Receive Inquiries",
        "sent-inquiries": "Send Inquiry",
        inspections: "Reecomm Inspections",
        wishlist: "My Activity & Preference",
        myprofile: "My Profile",
    };

    const title = tabTitles[id] || "User Details";

    return (
        <ProtectedRoute redirectPath="/">
            <Head>
                <title>{title} | Reecomm</title>
            </Head>
            <Navbar heroMode scrolled />
            <UserDetails initialTab={id} />
            <InspectionCouponPopup
                isOpen={!!pendingCoupon}
                onClose={() => setPendingCoupon(null)}
                coupon={pendingCoupon}
            />
        </ProtectedRoute>
    );
}

export async function getServerSideProps(context) {
    const { params } = context;
    const { id } = params || {};
    return {
        props: {
            initialTab: id || null,
        },
    };
}

export default Index;

