import { Toolbar } from "./toolbar";
import { Banner } from "./banner";

export function MainPage() {
    return (
        <>
            <Toolbar />
            <main className="flex flex-col items-center justify-center pb-4 ">
                <Banner />
            </main>
        </>
    );
}