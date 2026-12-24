import jwt, { JwtPayload } from "jsonwebtoken";

export const verifyAccessToken = async (token: string) => {
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as string,
    ) as JwtPayload;

    return {
      success: true,
      payload: decoded,
    };
  } catch {
    return {
      success: false,
      payload: null,
    };
  }
};
