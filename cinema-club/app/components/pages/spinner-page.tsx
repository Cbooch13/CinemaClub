import { Toolbar } from "../toolbar";
import { Wheel } from "../wheel";

export function SpinnerPage() {
    return (
        <>
            
            <main className="flex flex-col items-center justify-center pb-4 ">
                <Toolbar />
                <Wheel />

            </main>
        </>
    );
}