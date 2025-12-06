import { Toolbar } from "./toolbar";
import { Banner } from "./banner";

export function MainPage() {
    return (
        <>
            <Toolbar />
            <main className="flex flex-col items-center justify-center pb-4 ">
                <Banner />
                <p>Cinema is, at its core, a conversation—between the filmmaker and the audience,
                     between the past and the present, between each of us as we engage with the 
                     stories that shape our understanding of the world.  With that in mind, our journey begins.


                </p>
                
            </main>
        </>
    );
}