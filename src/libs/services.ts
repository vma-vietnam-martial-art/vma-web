import client from "./client";

const getMatchByContentId = async (
  exam_nanoid: string,
  sparring_content_id: string,
  token: string
) => {
  const res = await client.get(
    `/exam/${exam_nanoid}/exam-sparring-content/${sparring_content_id}/matchs/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return res.data.details;
};

const getMatchDetail = async (
  exam_nanoid: string,
  sparring_content_id: string,
  match_id: string,
  token: string
) => {
  const res = await client.get(
    `/exam/${exam_nanoid}/exam-sparring-content/${sparring_content_id}/matchs/${match_id}/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return res.data.details;
};

export { getMatchByContentId, getMatchDetail };
