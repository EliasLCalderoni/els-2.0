import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";

export default function Home() {
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const isAuth = await base44.auth.isAuthenticated();
      if (isAuth) {
        navigate(createPageUrl("Chat"));
      } else {
        navigate(createPageUrl("Welcome"));
      }
    };
    checkAuth();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-[#faf6ea] flex items-center justify-center">
      <h1 className="text-4xl font-bold">ELS</h1>
    </div>
  );
}