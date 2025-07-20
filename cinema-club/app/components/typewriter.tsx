import React, { useState, useEffect } from "react";

export function Typewriter({ text }: { text: string }) {
    const [displayedText, setDisplayedText] = useState("");

    useEffect(() => {
        let index = 0;
        const interval = setInterval(() => {
            if (index < text.length) {
                setDisplayedText((prev) => prev + text[index]);
                index++;
            } else {
                clearInterval(interval);
            }
        }, 100); // Adjust speed here

        return () => clearInterval(interval);
    }, [text]);

    return <h1 className="typewriter">{displayedText}</h1>;
}