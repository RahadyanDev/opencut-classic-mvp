export type Sponsor = {
	name: string;
	url: string;
	logo: string;
	description: string;
	invertOnDark?: boolean;
};

// Upstream sponsor relationships do not carry over to this unofficial
// fork; the list is intentionally empty until this project has its own.
export const SPONSORS: Sponsor[] = [];
