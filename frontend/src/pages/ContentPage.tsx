import { useGetImages } from "@api/useGetImages";
import StoredImageCard from "@components/stored-image-card/stored-image-card";
import { useNavigation } from "@hooks/useNavigation";
import { Button } from "@ui/button";

export default function ContentPage() {
    const { data, isInProgress, error } = useGetImages();
    const { navigate } = useNavigation();

    if (isInProgress) return <p>Loading...</p>;
    if (error) return <p>Error loading images</p>;

    return (
        <div className="p-4">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Images</h2>
                <div>
                    <Button
                        className="px-3 py-1.5 bg-green-600 hover:bg-green-700 rounded-md text-sm font-medium"
                        onClick={() => navigate("upload")}
                    >
                        Upload More
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {data?.map((item) => {
                    const timestamp = Date.parse(item.lastModified);

                    return (
                        <StoredImageCard
                            key={item.name}
                            imgSrc={item.url ?? ""}
                            title={item.name ?? "Untitled"}
                            lastModified={
                                isNaN(timestamp)
                                    ? undefined
                                    : new Date(timestamp)
                            }
                        />
                    );
                })}
            </div>
        </div>
    );
}
