import client from "./client";

const getMatchByContentId = async (
  exam_nanoid: string,
  sparring_content_id: string
) => {
  const res = await client.get(
    `/exam/${exam_nanoid}/exam-sparring-content/${sparring_content_id}/matchs/`
  );
  return res.data.details;
};

export { getMatchByContentId };
