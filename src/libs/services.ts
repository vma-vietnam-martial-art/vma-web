import client from "./client";
import type {
  MatchDetail,
  MatchNode,
  MatchResult,
  SparringContentDetail,
} from "./interfaces";

const pickDetails = <T>(value: unknown): T | null => (value as T | null) ?? null;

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
  return (res.data.details || []) as MatchNode[];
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
  return pickDetails<MatchDetail>(res.data.details);
};

const getMatchResults = async (
  exam_nanoid: string,
  sparring_content_id: string,
  token: string
) => {
  const res = await client.get(
    `/exam/${exam_nanoid}/exam-sparring-content/${sparring_content_id}/matchs/results/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return (res.data.details || []) as MatchResult[];
};

const getSparringContentDetail = async (
  exam_nanoid: string,
  sparring_content_id: string,
  token: string,
) => {
  const res = await client.get(
    `/exam/${exam_nanoid}/exam-sparring-content/${sparring_content_id}/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
  return pickDetails<SparringContentDetail>(res.data.details);
};

export { getMatchByContentId, getMatchDetail, getMatchResults, getSparringContentDetail };
