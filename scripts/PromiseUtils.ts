export function promiseTimeout(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export function runAsyncTasksSequentially(
    asyncWork: (() => Promise<void>)[]
): Promise<void> {
    return asyncWork.reduce(
        (p, stage) => p.then(() => stage()),
        Promise.resolve()
    );
}
