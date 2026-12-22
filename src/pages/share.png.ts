import { GET as render } from "./share/[id].png";
import type { APIRoute } from "astro";
export const GET: APIRoute = (context) => {
  context.props.title = "Technology, projects & writing";
  return render(context);
};
