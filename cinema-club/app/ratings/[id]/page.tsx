import { getCurrentUser, getPickById } from "@/lib/dal";
import { notFound } from "next/navigation";
import PickDetails from "@/components/pick-details";

export default async function PickPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    console.log("ID: " + id)
    const pick = await getPickById(id);
    const user = await getCurrentUser();
    // Determine if the current user can edit the pick (i.e., if they are the one who chose it)
    const canEdit = user?.id === pick?.chosenById;

    // If the pick is not found, render the NotFound component
    if (!pick) {
        notFound();
    }

    return <main>
        <PickDetails pick={pick} canEdit={canEdit} userId={user?.id} />     
        </main>;
}