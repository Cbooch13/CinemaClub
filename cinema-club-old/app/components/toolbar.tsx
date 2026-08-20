import React, { useState } from "react";
import { Link } from "react-router";
import { UserCircleIcon } from "@heroicons/react/24/outline";

export function Toolbar() {
    return (
        <nav className="sticky z-50 flex items-center w-full p-4 h-20 border-b border-red-400 bg-[#1e1c1d]">
            <Link to="/" className="font-bold text-lg">
                <img 
                    src="../../favicon.ico"
                    alt="Logo"
                    className="inline-block w-16 h-16 mr-2" 
                />
            </Link>
            <span className="w-full" />
            <Link to="/" className="hover:text-red-400 text-lg m-4">
            Home
            </Link>
            <Link to="/ratings" className="hover:text-red-400 text-lg m-4">
            Ratings
            </Link>
            <Link to="/spinner" className="hover:text-red-400 text-lg m-4">
            Spinner
            </Link>
            <Link to="/account" className="hover:text-red-400 text-lg m-4">
                <UserCircleIcon className="w-8 h-8" aria-hidden="true" />
            </Link>

        </nav>
    );
}