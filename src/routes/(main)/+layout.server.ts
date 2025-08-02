import type { LayoutServerLoad } from "./$types";
export const load: LayoutServerLoad = async (event) => {
    const cookies = event.cookies.get('consent') || '';
    const consentGiven = cookies
    return {
        user: event.locals.user,
        counterData: JSON.stringify(event.locals.counterData),
        props: {
            consentGiven,
        },
    };
}