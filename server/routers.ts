import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  user: router({
    updateProfile: protectedProcedure
      .input(z.object({
        region: z.string().optional(),
        age: z.number().optional(),
        gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']).optional(),
        occupation: z.string().optional(),
        interests: z.string().optional(),
        bio: z.string().optional(),
        skills: z.string().optional(),
        phone: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateUserProfile(ctx.user.id, input);
        return { success: true };
      }),
    
    getProfile: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserById(ctx.user.id);
    }),
  }),

  offers: router({
    list: publicProcedure
      .input(z.object({
        status: z.string().optional(),
        category: z.string().optional(),
        limit: z.number().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getOffers(input);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getOfferById(input.id);
      }),
    
    recommended: protectedProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ ctx, input }) => {
        return await db.getRecommendedOffers(ctx.user.id, input.limit);
      }),
    
    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        description: z.string(),
        category: z.string(),
        reward: z.number(),
        deadline: z.date().optional(),
        targetRegions: z.string().optional(),
        targetAgeMin: z.number().optional(),
        targetAgeMax: z.number().optional(),
        targetGenders: z.string().optional(),
        targetOccupations: z.string().optional(),
        targetInterests: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') {
          throw new Error('管理者のみが案件を作成できます');
        }
        return await db.createOffer({
          ...input,
          createdBy: ctx.user.id,
        });
      }),
  }),

  applications: router({
    myApplications: protectedProcedure.query(async ({ ctx }) => {
      return await db.getApplicationsByUserId(ctx.user.id);
    }),
    
    create: protectedProcedure
      .input(z.object({
        offerId: z.number(),
        message: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.createApplication({
          offerId: input.offerId,
          userId: ctx.user.id,
          message: input.message,
        });
      }),
    
    updateStatus: protectedProcedure
      .input(z.object({
        applicationId: z.number(),
        status: z.enum(['pending', 'approved', 'rejected', 'completed']),
        rewardPaid: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') {
          throw new Error('管理者のみが応募ステータスを変更できます');
        }
        
        await db.updateApplicationStatus(input.applicationId, input.status, input.rewardPaid);
        
        // If approved and reward is paid, create earning record
        if (input.status === 'approved' && input.rewardPaid) {
          const applications = await db.getApplicationsByUserId(ctx.user.id);
          const application = applications.find(app => app.id === input.applicationId);
          if (application) {
            await db.createEarning({
              userId: application.userId,
              offerId: application.offerId,
              applicationId: input.applicationId,
              amount: input.rewardPaid,
            });
          }
        }
        
        return { success: true };
      }),
  }),

  earnings: router({
    myEarnings: protectedProcedure.query(async ({ ctx }) => {
      return await db.getEarningsByUserId(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
