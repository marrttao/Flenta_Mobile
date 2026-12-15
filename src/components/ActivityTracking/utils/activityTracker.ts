let lastActivityAt = Date.now();

const activityTracker =
{
	touch(): void { lastActivityAt = Date.now(); },
	getLastActivityAt(): number { return lastActivityAt; }
};

export { activityTracker };