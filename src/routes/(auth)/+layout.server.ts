import { redirect } from '@sveltejs/kit';
import type { Load } from '@sveltejs/kit';

export const load: Load = ({ locals, url }) => {
    const redirectUrl = url.searchParams.get('redirect');
    
    if (locals.user && redirectUrl) {
        throw redirect(302, redirectUrl);
    } else if (locals.user) {
        throw redirect(302, '/');
    }
    
    return {
        user: locals.user,
        redirectUrl
    };
}
