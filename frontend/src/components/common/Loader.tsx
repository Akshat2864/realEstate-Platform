
interface LoaderProps {
  size?: "sm" | "md" | "lg";
  text?: string;
  fullScreen?: boolean;
}

const Loader = ({
  size = "md",
  text,
  fullScreen = false,
}: LoaderProps) => {
  const sizes = {
    sm: "h-5 w-5 border-2",
    md: "h-10 w-10 border-4",
    lg: "h-14 w-14 border-4",
  };

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullScreen ? "min-h-screen w-full" : "w-full py-8"
      }`}
    >
      <div
        className={`${sizes[size]} animate-spin rounded-full border-gray-300 border-t-blue-600`}
        role="status"
        aria-label="Loading"
      />

      {text && (
        <p className="text-sm font-medium text-gray-500">
          {text}
        </p>
      )}
    </div>
  );
};

export default Loader;
