import { truncateMiddle } from "../../lib/string";

type Item = {
    url: string;
    name: string;
    lastModified?: string | number;
};

type Props = {
    item: Item;
    onDelete?: (fileName: string) => void;
};

export default function ArticleCard({ item, onDelete }: Props) {
    if (!item) return null;

    const src = item.url ?? "";
    const title = item.name ?? "Untitled";
    const displayTitle = truncateMiddle(title, 14) ?? title;

    const isValidFile = item.name && item.url;

    return (
        <article className="bg-white/5 rounded-lg overflow-hidden shadow-md flex flex-col hover:scale-[1.01] transition-transform">
            {/* image container: maintain 4:3 aspect, cap to 320x240 but allow shrinking, black background */}
            <div className="w-full max-w-[320px] mx-auto aspect-[4/3] bg-black flex items-center justify-center">
                <img
                    src={src}
                    alt={title}
                    loading="lazy"
                    // do not upscale: allow the image to be its natural size up to the container, center it
                    className="max-w-full max-h-full w-auto h-auto"
                />
            </div>

            <footer className="p-3 flex items-center justify-between gap-2">
                <div className="flex-1">
                    <h3
                        className="text-sm font-medium text-white truncate"
                        title={title}
                    >
                        {displayTitle}
                    </h3>
                    <p className="text-xs text-white/60">
                        {item.lastModified
                            ? new Date(item.lastModified)
                                  .toLocaleString(undefined, {
                                      day: "2-digit",
                                      month: "2-digit",
                                      year: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                      hour12: false,
                                  })
                                  .replace(",", "")
                            : "Unknown"}
                    </p>
                </div>

                {isValidFile && (
                    <button
                        type="button"
                        aria-label={`Delete ${title}`}
                        onClick={() => onDelete?.(title)}
                        className="ml-3 inline-flex items-center gap-2 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-sm rounded-md shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                    >
                        Delete
                    </button>
                )}
            </footer>
        </article>
    );
}
