import { NextResponse } from "next/server";
import { DomainError } from "@/domain/split/errors";
import {
  InvalidSplitAllocationError,
  InvalidStateTransitionError,
  ParticipantNotFoundError,
  SettledPaymentImmutableError,
  SplitNotFoundError,
  UnauthorizedSplitMutationError,
} from "@/domain/split/errors";
import { ZodError } from "zod";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function mapDomainError(error: unknown) {
  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: "VALIDATION_ERROR", details: error.flatten() },
      { status: 400 },
    );
  }

  if (error instanceof SplitNotFoundError || error instanceof ParticipantNotFoundError) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  if (
    error instanceof InvalidSplitAllocationError ||
    error instanceof InvalidStateTransitionError ||
    error instanceof SettledPaymentImmutableError ||
    error instanceof UnauthorizedSplitMutationError
  ) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (error instanceof DomainError) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  console.error(error);
  return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
}
