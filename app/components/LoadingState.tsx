export function LoadingState() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-gray-300 border-t-purple-600"></div>
        <p className="mt-4 text-gray-600">Loading bat predictions...</p>
      </div>
    </div>
  );
}
