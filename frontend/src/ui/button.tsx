
type Props = {
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

export function Button(props: Props) {
    const { disabled, children } = props;

    return (
        <button
            className={`px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md text-white font-medium ${
                disabled ? "opacity-50 cursor-not-allowed" : ""
            }`}
            {...props}
        >
            {children}
        </button>
    );
}