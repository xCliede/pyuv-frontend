import { cn } from "@lib/cn";

type Props = {} & React.ButtonHTMLAttributes<HTMLButtonElement>;

export function Button(props: Props) {
    const ownProps = { ...props };
    const { disabled, children, className } = ownProps;
    delete ownProps.className;
    delete ownProps.children;

    const defaultClassName =
        "px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md text-white font-medium";
    const disabledClassName = disabled ? "opacity-50 cursor-not-allowed" : "";

    return (
        <button
            className={`${cn(defaultClassName, className, disabledClassName)}`}
            {...ownProps}
        >
            {children}
        </button>
    );
}
