import React, { useMemo, useRef, useState } from "react";

type MemberId = "tyler" | "sanjay" | "nate" | "jacob" | "caleb";

const MEMBERS: { id: MemberId; name: string; icon: string }[] = [
  { id: "tyler", name: "Tyler", icon: "💀" },
  { id: "sanjay", name: "Sanjay", icon: "🌸" },
  { id: "nate", name: "Nate", icon: "🏈" },
  { id: "jacob", name: "Jacob", icon: "🧑🏼" },
  { id: "caleb", name: "Caleb", icon: "🧩" },
];


export function Wheel() {
  return <>
        <p> Wheel in Progress </p>
        </>
}