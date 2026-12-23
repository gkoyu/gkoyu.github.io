import { files } from '../lib/icon';

export const getStaticPaths = () => Object.keys(files).map((icon) => ({ params: { icon } }));
export const GET = async ({ params }: { params: { icon: string } }) => new Response(new Uint8Array(await files[params.icon]()));
