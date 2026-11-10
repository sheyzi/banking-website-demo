import { error } from '@sveltejs/kit';
import { createKycZip, getAdminKyc, requireAdmin } from '#lib/server/admin';
import type { RequestHandler } from './$types';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const GET: RequestHandler = async ({ params, locals }) => {
	await requireAdmin(locals);

	if (!uuidPattern.test(params.userId)) {
		error(404, 'That KYC application could not be found.');
	}

	const { application, error: kycError } = await getAdminKyc(locals.supabase, params.userId);

	if (kycError) {
		error(500, 'We could not load this KYC application.');
	}

	if (!application) {
		error(404, 'That KYC application could not be found.');
	}

	const { zip, filename, error: zipError } = await createKycZip(locals.supabase, application);

	if (!zip) {
		error(404, zipError ?? 'The documents could not be downloaded.');
	}

	return new Response(zip, {
		headers: {
			'content-type': 'application/zip',
			'content-disposition': `attachment; filename="${filename}"`,
			'cache-control': 'private, no-store',
			'x-content-type-options': 'nosniff'
		}
	});
};
