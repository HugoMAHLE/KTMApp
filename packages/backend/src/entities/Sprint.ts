import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { Project } from './Project';
import { Task } from './Task';

@Entity()
export class Sprint {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ type: 'date' })
  startDate!: Date;

  @Column({ type: 'date' })
  endDate!: Date;

  @Column()
  projectId!: number;

  @ManyToOne(() => Project, (project) => project.sprints)
  @JoinColumn({ name: 'projectId' })
  project!: Project;

  @OneToMany(() => Task, (task) => task.sprint)
  tasks!: Task[];
}