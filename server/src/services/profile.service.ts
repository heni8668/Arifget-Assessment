import type { Repositories, TransactionRunner } from '../container';
import type { FreelancerBasic } from '../repositories/freelancer.repository';
import type { FreelancerProfileDTO, ServiceDTO } from '../types/dto';
import { ApiError } from '../utils/ApiError';
import type { CreateServiceInput, UpdateProfileInput, UpdateServiceInput } from '../validators/profile.validators';

export const MAX_SERVICES = 6;

/** Keeps the first spelling of each skill, ignoring case: ['Go', 'go', 'Rust'] -> ['Go', 'Rust']. */
export function dedupeSkills(names: string[]): string[] {
  const seen = new Map<string, string>();
  for (const name of names) {
    const key = name.trim().toLowerCase();
    if (key && !seen.has(key)) seen.set(key, name.trim());
  }
  return [...seen.values()];
}

export function createProfileService({ repos, transaction }: { repos: Repositories; transaction: TransactionRunner }) {
  async function ownFreelancer(userId: string): Promise<FreelancerBasic> {
    const freelancer = await repos.freelancers.findBasicByUserId(userId);
    if (!freelancer) throw ApiError.notFound('Freelancer profile');
    return freelancer;
  }

  async function get(userId: string): Promise<FreelancerProfileDTO> {
    const { slug } = await ownFreelancer(userId);
    const record = await repos.freelancers.findProfileBySlug(slug);
    if (!record) throw ApiError.notFound('Freelancer profile');
    const { userId: _owner, ...profile } = record;
    return profile;
  }

  async function update(userId: string, patch: UpdateProfileInput): Promise<FreelancerProfileDTO> {
    const freelancer = await ownFreelancer(userId);
    if (patch.categoryId !== undefined && !(await repos.categories.exists(patch.categoryId))) {
      throw ApiError.badRequest('Invalid request', { 'body.categoryId': ['Category does not exist'] });
    }
    await repos.freelancers.updateProfile(freelancer.id, patch);
    return get(userId);
  }

  async function setSkills(userId: string, names: string[]): Promise<FreelancerProfileDTO> {
    const freelancer = await ownFreelancer(userId);
    await transaction((r) => r.skills.replaceForFreelancer(freelancer.id, dedupeSkills(names)));
    return get(userId);
  }

  async function createService(userId: string, input: CreateServiceInput): Promise<ServiceDTO> {
    const freelancer = await ownFreelancer(userId);
    if ((await repos.services.countForFreelancer(freelancer.id)) >= MAX_SERVICES) {
      throw ApiError.conflict(`You can offer at most ${MAX_SERVICES} services`);
    }
    return repos.services.create(freelancer.id, input);
  }

  async function updateService(userId: string, serviceId: string, patch: UpdateServiceInput): Promise<ServiceDTO> {
    const freelancer = await ownFreelancer(userId);
    const updated = await repos.services.updateOwned(freelancer.id, serviceId, patch);
    // Someone else's service and a missing one look the same: no ids leak.
    if (!updated) throw ApiError.notFound('Service');
    return updated;
  }

  async function deleteService(userId: string, serviceId: string): Promise<void> {
    const freelancer = await ownFreelancer(userId);
    if (!(await repos.services.deleteOwned(freelancer.id, serviceId))) throw ApiError.notFound('Service');
  }

  return { get, update, setSkills, createService, updateService, deleteService };
}

export type ProfileService = ReturnType<typeof createProfileService>;
