import type React from "react-dom/src";

type Props = {
    imageProps: React.ImgHTMLAttributes<HTMLImageElement>;
    children?: React.ReactNode;
};

export default function ImageCard({ imageProps, children }: Props) {
    return (
        <article className="bg-white/5 rounded-lg overflow-hidden shadow-md flex flex-col hover:scale-[1.01] transition-transform">
            <div className="w-full max-w-[320px] mx-auto aspect-[4/3] bg-black flex items-center justify-center">
                <img
                    loading="lazy"
                    className="max-w-full max-h-full w-auto h-auto"
                    {...imageProps}
                />
            </div>

            <footer className="p-3 flex items-center justify-between gap-2">
                {children}
            </footer>
        </article>
    );
}
