using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace KresOdemeSistemi.API.Migrations
{
    /// <inheritdoc />
    public partial class OnayMimarisiEklendi : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "IslemTarihi",
                table: "Faturalar",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "OnayDurumu",
                table: "Faturalar",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "OnaylayanAdminId",
                table: "Faturalar",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "RetNedeni",
                table: "Faturalar",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IslemTarihi",
                table: "Faturalar");

            migrationBuilder.DropColumn(
                name: "OnayDurumu",
                table: "Faturalar");

            migrationBuilder.DropColumn(
                name: "OnaylayanAdminId",
                table: "Faturalar");

            migrationBuilder.DropColumn(
                name: "RetNedeni",
                table: "Faturalar");
        }
    }
}
