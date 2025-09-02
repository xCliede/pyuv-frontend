import { useImages } from "../api/useImages";
import ArticleCard from "./ArticleCard";

export default function ContentPage() {
  const { data, isLoading, error, refetch } = useImages();

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Error loading images</p>;

    const handleDelete = (fileName: string) => {
      // TODO: wire up delete logic (API call / state update)
      console.log("delete", fileName);
    };

    return (
      <div className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {data?.map((item) => (
            <ArticleCard key={item.name} item={item} onDelete={handleDelete} />
          ))}
        </div>
      </div>
    );
}
