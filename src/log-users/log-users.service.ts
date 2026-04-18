import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LogUser } from './entities/log_user.entity';
import { Repository } from 'typeorm';
import { EventoEnum } from 'src/helpers/enums/Evento.enum';

@Injectable()
export class LogUsersService {
  constructor(
    @InjectRepository(LogUser)
    private readonly logRepo: Repository<LogUser>,
  ) {}

  async registrarLoginExitoso(userId: number, hash: string): Promise<LogUser> {
    return await this.registrarEvento(userId, EventoEnum.LOGIN_EXITOSO, hash);
  }

  /**
   * Registra un evento de login fallido
   */
  async registrarLoginFallido(userId: number, ip: string, userAgent?: string): Promise<LogUser> {
    return await this.registrarEvento(userId, EventoEnum.LOGIN_FALLIDO, undefined);
  }

  /**
   * Método privado para registrar cualquier evento
   */
  private async registrarEvento(
    userId: number,
    evento: EventoEnum,
    hash?: string,
  ): Promise<LogUser> {
    try {
      // Crear el registro de log sin verificar usuario (ya que viene del servicio externo)
      const logEvento = this.logRepo.create({
        id_user: userId,
        event: evento,
        refreshToken: hash,
      });

      // Guardar en la base de datos
      const savedLog = await this.logRepo.save(logEvento);

      console.log(`Evento registrado: ${evento} para usuario ID ${userId}`);

      return savedLog;
    } catch (error) {
      console.error(`Error al registrar evento ${evento} para usuario ${userId}:`, error);
      throw error;
    }
  }

  async findOne(userId: string) {
    const log = await this.logRepo.findOne({
      where: { id_user: +userId },
      order: { date: 'DESC' },
    });
    if (!log) return undefined;

    return log;
  }

  async updateToken(id: number, rawToken: { refreshToken: string }) {
    const log = await this.logRepo.findOne({ where: { id_user: id }, order: { date: 'DESC' } });
    if (!log) return undefined;
    log.refreshToken = rawToken.refreshToken;
    await this.logRepo.save(log);
  }

  async logout(userId: string): Promise<void> {
    const log = await this.findOne(userId);
    if (!log) return;
    log.refreshToken = '';
    await this.logRepo.save(log);
  }
}
