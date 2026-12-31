import { NextResponse } from "next/server";
import { getMongoDb } from "@/lib/mongodb";
import { createDefaultPlannerState, getLocalDateKey } from "@/data/plannerDefaults";
import { PlannerState } from "@/types/planner";

const COLLECTION = "planners";
const PROFILE_ID = "rohit-2027";

interface PlannerDocument {
  profileId: string;
  userName: string;
  updatedAt: Date;
  summary: {
    tasksCount: number;
    goalsCount: number;
    habitsCount: number;
    waterLiters: number;
    stepsAfterDinner: number;
    currentMonthSaved: number;
    netWorthCurrent: number;
  };
  state: PlannerState;
}

function buildSummary(state: PlannerState) {
  return {
    tasksCount: state.tasks.length,
    goalsCount: state.goals.length,
    habitsCount: state.habits.length,
    waterLiters: state.waterLiters,
    stepsAfterDinner: state.stepsAfterDinner,
    currentMonthSaved: state.currentMonthSaved,
    netWorthCurrent: state.netWorthCurrent,
  };
}

export async function GET() {
  try {
    const db = await getMongoDb();
    const col = db.collection<PlannerDocument>(COLLECTION);

    const doc = await col.findOne({ profileId: PROFILE_ID });
    if (!doc) {
      const initialState = createDefaultPlannerState(getLocalDateKey(0));
      const now = new Date();
      const newDoc: PlannerDocument = {
        profileId: PROFILE_ID,
        userName: initialState.userName,
        updatedAt: now,
        summary: buildSummary(initialState),
        state: initialState,
      };
      await col.insertOne(newDoc);
      return NextResponse.json({
        ok: true,
        source: "mongodb",
        database: db.databaseName,
        collection: COLLECTION,
        profileId: PROFILE_ID,
        updatedAt: now.toISOString(),
        state: initialState,
      });
    }

    return NextResponse.json({
      ok: true,
      source: "mongodb",
      database: db.databaseName,
      collection: COLLECTION,
      profileId: PROFILE_ID,
      updatedAt: doc.updatedAt,
      state: doc.state,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "MongoDB error";
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const body = (await req.json()) as { state?: PlannerState };
    if (!body?.state || !Array.isArray(body.state.tasks)) {
      return NextResponse.json(
        { ok: false, error: "Invalid planner state payload" },
        { status: 400 }
      );
    }

    const db = await getMongoDb();
    const col = db.collection<PlannerDocument>(COLLECTION);
    const now = new Date();

    await col.updateOne(
      { profileId: PROFILE_ID },
      {
        $set: {
          profileId: PROFILE_ID,
          userName: body.state.userName,
          updatedAt: now,
          summary: buildSummary(body.state),
          state: body.state,
        },
      },
      { upsert: true }
    );

    return NextResponse.json({
      ok: true,
      source: "mongodb",
      database: db.databaseName,
      collection: COLLECTION,
      profileId: PROFILE_ID,
      updatedAt: now.toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "MongoDB error";
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500 }
    );
  }
}
